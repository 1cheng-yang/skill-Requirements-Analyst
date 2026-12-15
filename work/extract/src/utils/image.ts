export type ImageQuality = 'high' | 'balanced' | 'dataSaver'

export function responsiveSrcSet(src: string): string | undefined {
  if (!src.endsWith('.webp')) return undefined
  const base = src.replace(/\.webp$/, '')
  return `${base}-640.webp 640w, ${base}-1200.webp 1200w, ${src} 1600w`
}

function currentQuality(): ImageQuality {
  if (typeof window === 'undefined') return 'balanced'
  try {
    const raw = window.localStorage.getItem('photo-portfolio-settings')
    return raw ? (JSON.parse(raw).imageQuality as ImageQuality) || 'balanced' : 'balanced'
  } catch {
    return 'balanced'
  }
}

export function getResponsiveSizes(quality: ImageQuality = currentQuality()): string {
  if (quality === 'high') return '(max-width: 768px) 100vw, 1600px'
  if (quality === 'dataSaver') return '(max-width: 768px) 80vw, 640px'
  return '(max-width: 768px) 90vw, (max-width: 1280px) 45vw, 340px'
}
