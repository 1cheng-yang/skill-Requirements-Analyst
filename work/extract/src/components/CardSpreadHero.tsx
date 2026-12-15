import { useEffect, useMemo, useState } from 'react'
import { getResponsiveSizes, responsiveSrcSet } from '../utils/image.ts'

interface HeroManifest {
  images: string[]
}

interface CardSpreadHeroProps {
  slogan: string
  photographerName: string
}

function useWindowWidth() {
  const [width, setWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1024)

  useEffect(() => {
    let frame = 0
    const handleResize = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setWidth(window.innerWidth))
    }
    window.addEventListener('resize', handleResize, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return width
}

export default function CardSpreadHero({ slogan, photographerName }: CardSpreadHeroProps) {
  const [images, setImages] = useState<string[]>([])
  const [loaded, setLoaded] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [tapped, setTapped] = useState(false)
  const [mounted, setMounted] = useState(false)
  const width = useWindowWidth()

  useEffect(() => {
    setMounted(true)
    fetch('/gallery/hero/manifest.json')
      .then((res) => res.json())
      .then((data: HeroManifest) => {
        setImages(data.images || [])
        setLoaded(true)
      })
      .catch(() => {
        setImages([])
        setLoaded(true)
      })
  }, [])

  const cards = useMemo(() => {
    if (images.length > 0) return images
    return Array.from({ length: 7 }, () => null)
  }, [images])

  const count = cards.length
  const mid = (count - 1) / 2
  const isMobile = width < 768
  const cardWidth = isMobile ? 200 : width < 1024 ? 300 : 340
  const spread = hovered || tapped

  const maxSpread = Math.max(0, (width - cardWidth) / 2 - 24)
  const spreadStep = Math.min(
    isMobile ? 60 : 150,
    maxSpread / Math.max(1, Math.abs(mid))
  )

  const toggle = () => setTapped((prev) => !prev)

  return (
    <section className="relative z-10 flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-charcoal">
      <div className="z-10 px-6 text-center text-cream">
        <p className="font-mono text-[10px] tracking-[0.4em] opacity-70 md:text-xs">{slogan}</p>
        <h1 className="mt-4 font-serif text-4xl font-light tracking-[0.2em] md:text-6xl lg:text-7xl">
          {photographerName}
        </h1>
      </div>

      <div
        role="button"
        tabIndex={0}
        aria-label={spread ? '收起作品卡片' : '展开作品卡片'}
        aria-pressed={spread}
        className="relative mt-10 h-[260px] w-[200px] cursor-pointer perspective-[1200px] outline-none focus-visible:ring-1 focus-visible:ring-cream/60 md:mt-14 md:h-[380px] md:w-[300px] lg:h-[440px] lg:w-[340px]"
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') setHovered(true)
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') setHovered(false)
        }}
        onPointerUp={(event) => {
          if (event.pointerType !== 'mouse') toggle()
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            toggle()
          }
        }}
      >
        {cards.map((src, i) => {
          const offset = i - mid
          const baseRotate = offset * 3.5
          const spreadRotate = offset * (isMobile ? 7 : 10)
          const baseX = offset * 3
          const spreadX = offset * spreadStep
          const baseY = i * -1.5
          const spreadY = Math.abs(offset) * (isMobile ? -6 : -14)

          const r = spread ? spreadRotate : baseRotate
          const x = spread ? spreadX : baseX
          const y = spread ? spreadY : baseY

          return (
            <div
              key={i}
              className={`absolute left-0 top-0 h-full w-full origin-bottom overflow-hidden rounded-sm shadow-2xl transition-all duration-700 ease-out ${
                mounted ? 'opacity-100' : 'opacity-0 scale-75'
              }`}
              style={{
                transform: `translate(${x}px, ${y}px) rotate(${r}deg)`,
                zIndex: i,
                transitionDelay: `${i * 35}ms`,
              }}
            >
              {src ? (
                <img
                  src={src}
                  srcSet={responsiveSrcSet(src)}
                  sizes={getResponsiveSizes()}
                  alt={`${photographerName} 摄影作品 ${i + 1}`}
                  className="h-full w-full object-cover"
                  loading={i < 3 ? 'eager' : 'lazy'}
                  decoding="async"
                />
              ) : (
                <div
                  className="h-full w-full"
                  style={{
                    background: `linear-gradient(145deg, #2c2c2c 0%, #1a1a1a 60%, ${
                      i % 2 === 0 ? '#8b7355' : '#7a9e9f'
                    } 100%)`,
                  }}
                />
              )}
            </div>
          )
        })}
      </div>

      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 font-mono text-[10px] tracking-[0.3em] text-cream/50 md:bottom-16">
        {loaded && images.length > 0
          ? isMobile
            ? '轻触展开'
            : '悬停展开'
          : '准备素材中…'}
      </div>

      <a
        href="#gallery"
        onClick={(event) => {
          event.preventDefault()
          document.querySelector('#gallery')?.scrollIntoView({ behavior: 'smooth' })
        }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 font-mono text-[10px] tracking-[0.25em] text-cream/40 transition-colors hover:text-cream/80"
      >
        SCROLL TO ENTER
      </a>
    </section>
  )
}
