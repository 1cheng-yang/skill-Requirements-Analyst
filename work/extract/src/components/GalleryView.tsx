import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import type { Photo, Series } from '../types'
import Lightbox from './Lightbox.tsx'
import { useFocusTrap } from '../hooks/useFocusTrap.ts'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'
import { getResponsiveSizes, responsiveSrcSet } from '../utils/image.ts'

type ViewMode = 'masonry' | 'horizontal'

interface GalleryViewProps {
  series: Series
  onClose: () => void
  initialMode?: ViewMode
}

const fallbackGradients = [
  'linear-gradient(145deg, #1a1a1a 0%, #2c2c2c 50%, #8b7355 100%)',
  'linear-gradient(145deg, #1a1a1a 0%, #2c2c2c 50%, #7a9e9f 100%)',
  'linear-gradient(145deg, #1a1a1a 0%, #2c2c2c 50%, #b8a9a0 100%)',
  'linear-gradient(145deg, #2c2c2c 0%, #1a1a1a 60%, #c4a87c 100%)',
]

function PhotoThumb({
  photo,
  index,
  onClick,
}: {
  photo: Photo
  index: number
  onClick: () => void
}) {
  const [errored, setErrored] = useState(false)
  const label = `查看作品：${photo.title || '未命名作品'}`

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onClick()
    }
  }

  if (errored || !photo.src) {
    return (
      <div
        role="button"
        tabIndex={0}
        aria-label={label}
        onClick={onClick}
        onKeyDown={handleKeyDown}
        className="group relative cursor-pointer overflow-hidden bg-charcoal outline-none focus-visible:ring-1 focus-visible:ring-film-brown"
        style={{ background: fallbackGradients[index % fallbackGradients.length] }}
      >
        <div className="flex aspect-[4/5] items-center justify-center p-6">
          <p className="font-serif text-lg text-cream/60">{photo.title || '未命名作品'}</p>
        </div>
      </div>
    )
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      className="group relative cursor-pointer overflow-hidden bg-charcoal outline-none focus-visible:ring-1 focus-visible:ring-film-brown"
    >
      <div className="ken-burns-hover h-full w-full">
        <img
          src={photo.src}
          srcSet={responsiveSrcSet(photo.src)}
          sizes={getResponsiveSizes()}
          alt={photo.title || ''}
          className="h-full w-full object-cover"
          loading="lazy"
          decoding="async"
          onError={() => setErrored(true)}
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-transparent to-transparent opacity-100 transition-opacity duration-500 md:opacity-0 md:group-hover:opacity-100" />
      <div className="absolute inset-x-0 bottom-0 translate-y-0 p-5 text-cream opacity-100 transition-all duration-500 md:translate-y-4 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100">
        <p className="font-serif text-lg font-light">{photo.title}</p>
        {photo.caption && (
          <p className="mt-1 font-sans text-xs text-cream/70">{photo.caption}</p>
        )}
      </div>
    </div>
  )
}

function MasonryGrid({
  photos,
  onPhotoClick,
}: {
  photos: Photo[]
  onPhotoClick: (index: number) => void
}) {
  return (
    <div className="columns-1 gap-4 md:columns-2 lg:columns-3">
      {photos.map((photo, index) => (
        <div key={photo.id} className="mb-4 break-inside-avoid">
          <PhotoThumb photo={photo} index={index} onClick={() => onPhotoClick(index)} />
        </div>
      ))}
    </div>
  )
}

function HorizontalGallery({
  photos,
  onPhotoClick,
}: {
  photos: Photo[]
  onPhotoClick: (index: number) => void
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const reducedMotion = useReducedMotion()

  const scrollToIndex = useCallback((index: number) => {
    const track = trackRef.current
    if (!track) return
    const item = track.children[index] as HTMLElement | undefined
    if (!item) return
    track.scrollTo({ left: item.offsetLeft, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    if (photos.length <= 1 || isDragging || reducedMotion) return
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % photos.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [photos.length, isDragging, reducedMotion])

  useEffect(() => {
    scrollToIndex(current)
  }, [current, scrollToIndex])

  const handleScroll = () => {
    const track = trackRef.current
    if (!track) return
    const items = Array.from(track.children) as HTMLElement[]
    if (items.length === 0) return
    const closest = items.reduce((best, item, index) => {
      const distance = Math.abs(item.offsetLeft - track.scrollLeft)
      const bestDistance = Math.abs(items[best].offsetLeft - track.scrollLeft)
      return distance < bestDistance ? index : best
    }, 0)
    setCurrent(closest)
  }

  return (
    <div className="relative">
      <div
        ref={trackRef}
        onScroll={handleScroll}
        onMouseDown={() => setIsDragging(true)}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
        onTouchStart={() => setIsDragging(true)}
        onTouchEnd={() => setIsDragging(false)}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto overscroll-x-contain pb-6 scrollbar-hide"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {photos.map((photo, index) => (
          <div
            key={photo.id}
            className="w-[85vw] flex-shrink-0 snap-center md:w-[60vw] lg:w-[45vw]"
          >
            <PhotoThumb photo={photo} index={index} onClick={() => onPhotoClick(index)} />
          </div>
        ))}
      </div>

      <div className="mt-6 flex justify-center gap-2">
        {photos.map((_, index) => (
          <button
            key={index}
            onClick={() => {
              setCurrent(index)
              scrollToIndex(index)
            }}
            className={`h-[2px] transition-all duration-500 ${
              index === current ? 'w-8 bg-film-brown' : 'w-4 bg-charcoal/20 hover:bg-charcoal/40'
            }`}
            aria-label={`第 ${index + 1} 张`}
            aria-current={index === current}
          />
        ))}
      </div>
    </div>
  )
}

export default function GalleryView({ series, onClose, initialMode = 'masonry' }: GalleryViewProps) {
  const [mode, setMode] = useState<ViewMode>(initialMode)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const dialogRef = useFocusTrap<HTMLDivElement>(lightboxIndex === null)

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && lightboxIndex === null) onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [lightboxIndex, onClose])

  const photos = series.photos

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gallery-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-cream"
    >
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-charcoal/10 bg-cream/90 px-6 py-4 backdrop-blur-sm md:px-12">
        <div>
          <p className="font-mono text-[10px] tracking-[0.3em] text-film-brown">{series.year}</p>
          <h2 id="gallery-title" className="font-serif text-2xl font-light tracking-wide md:text-3xl">
            {series.title}
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden border border-charcoal/20 md:flex">
            <button
              onClick={() => setMode('masonry')}
              className={`px-3 py-1.5 text-xs tracking-wider transition-colors ${
                mode === 'masonry' ? 'bg-charcoal text-cream' : 'text-charcoal hover:text-film-brown'
              }`}
              aria-pressed={mode === 'masonry'}
            >
              瀑布流
            </button>
            <button
              onClick={() => setMode('horizontal')}
              className={`px-3 py-1.5 text-xs tracking-wider transition-colors ${
                mode === 'horizontal'
                  ? 'bg-charcoal text-cream'
                  : 'text-charcoal hover:text-film-brown'
              }`}
              aria-pressed={mode === 'horizontal'}
            >
              横向
            </button>
          </div>
          <button
            data-autofocus
            onClick={onClose}
            className="font-mono text-xs tracking-widest text-charcoal/70 transition-colors hover:text-charcoal"
          >
            关闭
          </button>
        </div>
      </header>

      <div className="px-6 py-10 md:px-12 lg:px-20">
        <p className="max-w-2xl font-sans text-sm leading-relaxed text-charcoal/70">
          {series.description}
        </p>
      </div>

      <div className="px-6 pb-24 md:px-12 lg:px-20">
        {photos.length > 0 ? (
          mode === 'masonry' ? (
            <MasonryGrid photos={photos} onPhotoClick={setLightboxIndex} />
          ) : (
            <HorizontalGallery photos={photos} onPhotoClick={setLightboxIndex} />
          )
        ) : (
          <div className="py-24 text-center">
            <p className="font-serif text-xl text-charcoal/40">该系列暂无作品</p>
          </div>
        )}
      </div>

      {lightboxIndex !== null && (
        <Lightbox
          photos={photos}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </div>
  )
}
