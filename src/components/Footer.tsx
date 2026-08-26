import { Dumbbell } from 'lucide-react'
import { InstagramIcon, TikTokIcon, YouTubeIcon } from './icons/SocialIcons'

const SOCIALS = [
  { label: 'Instagram', href: 'https://instagram.com', Icon: InstagramIcon },
  { label: 'TikTok', href: 'https://tiktok.com', Icon: TikTokIcon },
  { label: 'YouTube', href: 'https://youtube.com', Icon: YouTubeIcon },
]

export function Footer() {
  return (
    <footer className="border-t border-border bg-background px-6 py-12 sm:px-10">
      <div className="mx-auto flex max-w-[1480px] flex-col items-center gap-8 sm:flex-row sm:justify-between">
        <div className="flex items-center gap-2.5">
          <Dumbbell className="size-5 text-primary" strokeWidth={2.25} aria-hidden />
          <span className="font-display text-base font-bold tracking-[0.08em] text-primary">NOVA</span>
        </div>

        <p className="text-center text-xs text-muted sm:text-sm">
          © 2026 NOVA Gym · 88 Curtain Road, Shoreditch, London EC2A · Open 6am–10pm Daily
        </p>

        <div className="flex items-center gap-4">
          {SOCIALS.map(({ label, href, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={label}
              className="flex size-9 items-center justify-center rounded-full border border-border text-muted transition-colors duration-200 hover:border-primary hover:text-primary"
            >
              <Icon className="size-4" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}
