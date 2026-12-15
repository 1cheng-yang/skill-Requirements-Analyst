import { useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import type { Series } from '../types'
import { useScrollReveal } from '../hooks/useScrollReveal.ts'
import { getResponsiveSizes, responsiveSrcSet } from '../utils/image.ts'

interface SeriesCardProps {
  series: Series
  index: number
  onSelect: (series: Series) => void
}

export default function SeriesCard({ series, index, onSelect }: SeriesCardProps) {
  const [imageErrored, setImageErrored] = useState(false)
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>()

  const hasImage = series.cover && !imageErrored

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect(series)
    }
  }

  return (
    <div
      ref={ref}
      role="button"
      tabIndex={0}
      aria-label={`查看系列：${series.title}`}
      onClick={() => onSelect(series)}
      onKeyDown={handleKeyDown}
      className={`group relative cursor-pointer overflow-hidden bg-charcoal outline-none transition-all duration-700 focus-visible:ring-1 focus-visible:ring-film-brown ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      }`}
      style={{ transitionDelay: `${index * 80}ms` }}
    >
      {hasImage ? (
        <div className="ken-burns-hover aspect-[4/5] w-full">
          <img
            src={series.cover}
            srcSet={responsiveSrcSet(series.cover)}
            sizes={getResponsiveSizes()}
            alt={series.title}
            className="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
            onError={() => setImageErrored(true)}
          />
        </div>
      ) : (
        <div className="flex aspect-[4/5] w-full items-center justify-center bg-gradient-to-br from-warm-gray to-cream p-6">
          <p className="font-serif text-lg font-light text-charcoal/40">{series.title}</p>
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-charcoal/10 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100 md:opacity-0" />

      <div className="absolute inset-x-0 bottom-0 p-5 text-cream md:translate-y-4 md:opacity-0 md:transition-all md:duration-500 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-visible:translate-y-0 md:group-focus-visible:opacity-100">
        <p className="font-mono text-[10px] tracking-[0.25em] text-cream/70">{series.year}</p>
        <h3 className="mt-1 font-serif text-2xl font-light">{series.title}</h3>
        <p className="mt-2 max-h-24 font-sans text-xs leading-relaxed text-cream/80 md:max-h-0 md:overflow-hidden md:transition-all md:duration-500 md:group-hover:max-h-24 md:group-focus-visible:max-h-24">
          {series.description}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {series.tags.map((tag) => (
            <span
              key={tag}
              className="border border-cream/30 px-2 py-0.5 font-mono text-[9px] tracking-wider text-cream/70"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
