/**
 * Framework-agnostic core for handling a lead submission (free trial / membership
 * request). Used by both the Vite dev-server middleware (vite.config.ts) and the
 * Vercel serverless function (api/lead.ts) so the two entry points share one
 * validation + email path. Server-only — never imported from client code, so
 * process.env values referenced here never reach the browser bundle.
 */

export interface LeadPayload {
  type: 'free_trial' | 'membership'
  name: string
  email: string
  phone?: string
  message?: string
  plan?: string
}

export interface LeadResult {
  ok: boolean
  status: number
  error?: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^[0-9+()\-\s]{7,20}$/
const PLANS = ['Flex', 'Full Access', 'All In']
const DEDUPE_WINDOW_MS = 60_000

const recentSubmissions = new Map<string, number>()

function hasRecentDuplicate(key: string): boolean {
  const last = recentSubmissions.get(key)
  return !!last && Date.now() - last < DEDUPE_WINDOW_MS
}

// Only called once an email actually sends — a failed attempt (missing key,
// Resend error) must never block the visitor from retrying.
function markSubmitted(key: string) {
  const now = Date.now()
  recentSubmissions.set(key, now)
  if (recentSubmissions.size > 500) {
    for (const [existingKey, timestamp] of recentSubmissions) {
      if (now - timestamp > DEDUPE_WINDOW_MS) recentSubmissions.delete(existingKey)
    }
  }
}

function validate(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') return 'Invalid request body.'
  const body = payload as Record<string, unknown>

  if (typeof body.name !== 'string' || body.name.trim().length < 2) {
    return 'Please enter your name.'
  }
  if (typeof body.email !== 'string' || !EMAIL_RE.test(body.email.trim())) {
    return 'Please enter a valid email address.'
  }
  if (body.phone !== undefined && body.phone !== '') {
    if (typeof body.phone !== 'string' || !PHONE_RE.test(body.phone.trim())) {
      return 'Please enter a valid phone number.'
    }
  }
  if (body.type !== 'free_trial' && body.type !== 'membership') {
    return 'Invalid request type.'
  }
  if (body.type === 'membership' && !PLANS.includes(body.plan as string)) {
    return 'Please select a valid membership plan.'
  }
  if (body.message !== undefined && (typeof body.message !== 'string' || body.message.length > 600)) {
    return 'Message is too long.'
  }
  return null
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function buildEmail(payload: LeadPayload) {
  const subject =
    payload.type === 'membership' ? 'NOVA GYM — New Membership Request' : 'NOVA GYM — New Free Trial Request'

  const rows: [string, string][] = [
    ['Name', payload.name.trim()],
    ['Email', payload.email.trim()],
  ]
  if (payload.phone?.trim()) rows.push(['Phone', payload.phone.trim()])
  if (payload.type === 'membership' && payload.plan) rows.push(['Selected membership', payload.plan])
  if (payload.message?.trim()) rows.push(['Message', payload.message.trim()])

  const text = rows.map(([label, value]) => `${label}: ${value}`).join('\n')
  const html = `
    <div style="font-family:Arial,sans-serif;background:#0d0d0d;padding:32px;color:#f5f5f5;">
      <h1 style="font-size:18px;margin:0 0 20px;color:#8fe619;">${escapeHtml(subject)}</h1>
      <table style="border-collapse:collapse;width:100%;max-width:480px;">
        ${rows
          .map(
            ([label, value]) => `
          <tr>
            <td style="padding:8px 12px 8px 0;color:#8c8c8c;font-size:13px;vertical-align:top;white-space:nowrap;">${escapeHtml(label)}</td>
            <td style="padding:8px 0;color:#f5f5f5;font-size:14px;">${escapeHtml(value)}</td>
          </tr>`,
          )
          .join('')}
      </table>
    </div>
  `

  return { subject, text, html }
}

async function sendNotificationEmail(payload: LeadPayload, apiKey: string) {
  const to = process.env.LEAD_NOTIFY_EMAIL || 'shifaaverse@gmail.com'
  const from = process.env.EMAIL_FROM || 'NOVA GYM <onboarding@resend.dev>'
  const { subject, text, html } = buildEmail(payload)

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from, to: [to], subject, text, html }),
  })

  if (!response.ok) {
    const body = await response.text().catch(() => '')
    throw new Error(`Resend request failed (${response.status}): ${body}`)
  }
}

export async function processLeadSubmission(rawPayload: unknown): Promise<LeadResult> {
  const validationError = validate(rawPayload)
  if (validationError) {
    return { ok: false, status: 400, error: validationError }
  }

  const payload = rawPayload as LeadPayload
  const dedupeKey = `${payload.type}:${payload.email.trim().toLowerCase()}`
  if (hasRecentDuplicate(dedupeKey)) {
    return {
      ok: false,
      status: 429,
      error: "You've already sent a request — we'll be in touch shortly.",
    }
  }

  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    console.error('[lead] RESEND_API_KEY is not configured — cannot send notification email.')
    return { ok: false, status: 500, error: 'Email delivery is not configured. Please try again later.' }
  }

  try {
    await sendNotificationEmail(payload, apiKey)
    markSubmitted(dedupeKey)
    return { ok: true, status: 200 }
  } catch (error) {
    console.error('[lead] Failed to send notification email:', error)
    return { ok: false, status: 502, error: 'We could not deliver your request right now. Please try again shortly.' }
  }
}
