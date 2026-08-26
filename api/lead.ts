import { processLeadSubmission } from '../src/server/leadHandler'

// Minimal structural types instead of a @vercel/node dependency — the actual
// runtime objects Vercel passes are standard Node IncomingMessage/ServerResponse
// with these fields/methods attached.
interface VercelRequest {
  method?: string
  body?: unknown
}

interface VercelResponse {
  status(code: number): VercelResponse
  json(body: unknown): void
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' })
    return
  }

  const result = await processLeadSubmission(req.body)
  res.status(result.status).json(result)
}
