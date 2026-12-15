import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, TouchEvent as ReactTouchEvent } from 'react'
import type { Photo } from '../types'
import { useFocusTrap } from '../hooks/useFocusTrap.ts'
import { getResponsiveSizes, responsiveSrcSet } from '../utils/image.ts'

interface LightboxProps {
  photos: Photo[]
  initialIndex: number
  onClose: () => void
}

const fallbackGradients = [
  'linear-gradient(145deg, #1a1a1a 0%, #2c2c2c 50%, #8b7355 100%)',
  'linear-gradient(145deg, #1a1a1a 0%, #2c2c2c 50%, #7a9e9f 100%)',
  'linear-gradient(145deg, #1a1a1a 0%, #2c2c2c 50%, #b8a9a0 100%)',
]

export default function Lightbox({ photos, initialIndex, onClose }: LightboxProps) {
  const [index, setIndex] = useState(initialIndex)
  const [zoomed, setZoomed] = useState(false)
  const [errored, setErrored] = useState(false)
  const touchStartXRef = useRef(0)
  const dialogRef = useFocusTrap<HTMLDivElement>()
  const photo = photos[index]

  const goPrev = useCallback(() => {
    setIndex((prev) => (prev > 0 ? prev - 1 : photos.length - 1))
    setZoomed(false)
    setErrored(false)
  }, [photos.length])

  const goNext = useCallback(() => {
    setIndex((prev) => (prev < photos.length - 1 ? prev + 1 : 0))
    setZoomed(false)
    setErrored(false)
  }, [photos.length])

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowLeft') goPrev()
      if (event.key === 'ArrowRight') goNext()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose, goPrev, goNext])

  useEffect(() => {
    if (photos.length <= 1) return
    const neighbors = [
      photos[(index - 1 + photos.length) % photos.length],
      photos[(index + 1) % photos.length],
    ]
    neighbors.forEach((neighbor) => {
      if (!neighbor.src) return
      const image = new Image()
      image.src = neighbor.src
    })
  }, [index, photos])

  const handleTouchStart = (event: ReactTouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = event.touches[0].clientX
  }

  const handleTouchEnd = (event: ReactTouchEvent<HTMLDivElement>) => {
    const diff = event.changedTouches[0].clientX - touchStartXRef.current
    if (diff > 50) goPrev()
    if (diff < -50) goNext()
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation()
      onClose()
    }
  }

  if (!photo) return null

  const hasExif = photo.exif && Object.values(photo.exif).some(Boolean)

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`作品大图：${photo.title || '未命名作品'}`}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-charcoal/95"
      onClick={() => onClose()}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onKeyDown={handleKeyDown}
    >
      {hasExif && (
        <div className="absolute left-4 top-4 z-20 max-w-[70vw] font-mono text-[10px] leading-relaxed text-cream/70 md:left-8 md:top-8 md:text-xs">
          {photo.exif?.aperture && <p>光圈 {photo.exif.aperture}</p>}
          {photo.exif?.shutter && <p>快门 {photo.exif.shutter}</p>}
          {photo.exif?.iso && <p>ISO {photo.exif.iso}</p>}
          {photo.exif?.lens && <p>镜头 {photo.exif.lens}</p>}
          {photo.exif?.film && <p>胶片 {photo.exif.film}</p>}
        </div>
      )}

      <button
        data-autofocus
        aria-label="关闭大图"
        onClick={(event) => {
          event.stopPropagation()
          onClose()
        }}
        className="absolute right-4 top-4 z-20 font-mono text-xs tracking-widest text-cream/70 transition-colors hover:text-cream md:right-8 md:top-8"
      >
        CLOSE
      </button>

      {photos.length > 1 && (
        <button
          aria-label="上一张"
          onClick={(event) => {
            event.stopPropagation()
            goPrev()
          }}
          className="absolute left-2 top-1/2 z-20 -translate-y-1/2 p-4 text-cream/50 transition-colors hover:text-cream md:left-6"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      )}

      <div
        className="relative max-h-full max-w-full p-6 md:p-12 lg:p-20"
        onClick={(event) => event.stopPropagation()}
        onDoubleClick={() => setZoomed((z) => !z)}
      >
        {errored || !photo.src ? (
          <div
            className="flex h-[60vh] w-[80vw] items-center justify-center"
            style={{ background: fallbackGradients[index % fallbackGradients.length] }}
          >
            <p className="font-serif text-2xl text-cream/60">{photo.title || '图片加载失败'}</p>
          </div>
        ) : (
          <img
            src={photo.src}
            srcSet={responsiveSrcSet(photo.src)}
            sizes={getResponsiveSizes('high')}
            alt={photo.title || ''}
            className={`max-h-[85vh] max-w-full object-contain transition-transform duration-500 ${
              zoomed ? 'scale-100 cursor-zoom-out' : 'scale-[0.92] cursor-zoom-in'
            }`}
            loading="eager"
            decoding="async"
            onError={() => setErrored(true)}
          />
        )}

        <div className="absolute bottom-4 left-0 right-0 px-4 text-center">
          <p className="font-serif text-base text-cream/90 md:text-lg">{photo.title}</p>
          <p className="font-mono text-[10px] tracking-wider text-cream/50">
            {index + 1} / {photos.length} · 双击{zoomed ? '缩小' : '放大至 100%'}
          </p>
        </div>
      </div>

      {photos.length > 1 && (
        <button
          aria-label="下一张"
          onClick={(event) => {
            event.stopPropagation()
            goNext()
          }}
          className="absolute right-2 top-1/2 z-20 -translate-y-1/2 p-4 text-cream/50 transition-colors hover:text-cream md:right-6"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
            <path d="M9 18l6-6 6-6" />
          </svg>
        </button>
      )}
    </div>
  )
}
