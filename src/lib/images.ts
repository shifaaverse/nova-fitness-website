/**
 * Curated Unsplash editorial photography — dark, dramatic gym/fitness
 * imagery matching the NOVA GYM brand. Ids are Unsplash photo ids;
 * `unsplashUrl` builds a responsive, format-optimized CDN url.
 */
export const PHOTO = {
  heroFloor: 'photo-1637430308606-86576d8fef3c',
  strengthFloor: 'photo-1734630341082-0fec0e10126c',
  cardioDeck: 'photo-1693214674451-d6bd02e642d1',
  studios: 'photo-1637870473618-8c9fa7d11f0a',
  trainerMale: 'photo-1733231291539-a1b0305c210a',
  trainerFemale: 'photo-1434847868581-86e8a2b8e7a3',
  trainerStrength: 'photo-1579758682665-53a1a614eea6',
} as const

interface UnsplashOptions {
  width: number
  quality?: number
  height?: number
}

export function unsplashUrl(id: string, { width, quality = 75, height }: UnsplashOptions) {
  const params = new URLSearchParams({
    auto: 'format',
    fit: 'crop',
    q: String(quality),
    w: String(Math.round(width)),
  })
  if (height) params.set('h', String(Math.round(height)))
  return `https://images.unsplash.com/${id}?${params.toString()}`
}

export function unsplashSrcSet(id: string, widths: number[], quality = 75) {
  return widths.map((w) => `${unsplashUrl(id, { width: w, quality })} ${w}w`).join(', ')
}
