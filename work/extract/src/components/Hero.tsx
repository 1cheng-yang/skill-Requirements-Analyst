import { useEffect, useState } from 'react'

interface HeroProps {
  images: string[]
  slogan: string
  photographerName: string
}

const fallbackGradients = [
  'linear-gradient(135deg, #2c2c2c 0%, #1a1a1a 60%, #8b7355 100%)',
  'linear-gradient(135deg, #1a1a1a 0%, #2c2c2c 50%, #7a9e9f 100%)',
  'linear-gradient(135deg, #2c2c2c 0%, #1a1a1a 70%, #b8a9a0 100%)',
]

function ImageLayer({
  src,
  active,
  onError,
}: {
  src: string
  active: boolean
  onError: () => void
}) {
  const [errored, setErrored] = useState(false)

  if (errored || !src) {
    return (
      <div
        className={`absolute inset-0 transition-opacity duration-1000 ease-out ${active ? 'opacity-100' : 'opacity-0'}`}
        style={{
          background: fallbackGradients[Math.floor(Math.random() * fallbackGradients.length)],
        }}
      />
    )
  }

  return (
    <div
      className={`absolute inset-0 transition-opacity duration-1000 ease-out ${active ? 'opacity-100' : 'opacity-0'}`}
    >
      <div className="animate-breathe absolute inset-0">
        <img
          src={src}
          alt=""
          className="h-full w-full object-cover"
          onError={() => {
            setErrored(true)
            onError()
          }}
        />
      </div>
    </div>
  )
}

export default function Hero({ images, slogan, photographerName }: HeroProps) {
  const [current, setCurrent] = useState(0)
  const [failed, setFailed] = useState<Set<number>>(new Set())

  const slides = images.length > 0 ? images : ['', '', '']

  useEffect(() => {
    if (slides.length <= 1) return
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [slides.length])

  const handleScroll = () => {
    window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })
  }

  return (
    <section className="relative h-screen w-full overflow-hidden bg-charcoal">
      {/* Background slides */}
      {slides.map((src, index) => (
        <ImageLayer
          key={index}
          src={src}
          active={index === current}
          onError={() => {
            setFailed((prev) => new Set(prev).add(index))
          }}
        />
      ))}

      {/* Soft vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(circle at center, transparent 0%, rgba(26,26,26,0.35) 100%)',
        }}
      />

      {/* Content */}
      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center text-cream">
        <p className="mb-6 font-serif text-sm tracking-[0.35em] text-warm-gold md:text-base">
          {slogan}
        </p>
        <h1 className="font-serif text-5xl font-light tracking-[0.12em] md:text-7xl lg:text-8xl">
          {photographerName}
        </h1>

        <button
          onClick={handleScroll}
          className="group mt-12 border border-film-brown px-8 py-3 font-sans text-xs tracking-[0.25em] text-film-brown transition-all duration-500 hover:bg-film-brown hover:text-cream"
        >
          进入作品集
        </button>
      </div>

      {/* Scroll hint */}
      <div className="absolute bottom-10 right-8 z-20 hidden items-center gap-2 text-cream md:flex">
        <span className="font-mono text-[10px] tracking-[0.2em] opacity-70">
          SCROLL TO ENTER
        </span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="animate-bounce opacity-70"
        >
          <path d="M12 5v14M5 12l7 7 7-7" />
        </svg>
      </div>

      {/* Slide indicators */}
      <div className="absolute bottom-10 left-8 z-20 flex gap-2">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={`h-[2px] transition-all duration-500 ${
              index === current ? 'w-8 bg-warm-gold' : 'w-4 bg-cream/30 hover:bg-cream/50'
            }`}
            aria-label={`切换到第 ${index + 1} 张`}
          />
        ))}
      </div>

      {/* All slides failed fallback notice */}
      {failed.size === slides.length && (
        <div className="absolute bottom-24 left-1/2 z-20 -translate-x-1/2 text-center">
          <p className="font-mono text-[10px] tracking-wider text-cream/50">
            请在 public/gallery/hero/ 放入首屏图片并更新 gallery.json
          </p>
        </div>
      )}
    </section>
  )
}
