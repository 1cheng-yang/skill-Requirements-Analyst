import { useMemo, useState } from 'react'
import type { Series } from '../types'
import SeriesCard from './SeriesCard.tsx'
import { useScrollReveal } from '../hooks/useScrollReveal.ts'

interface GallerySectionProps {
  series: Series[]
  onSelectSeries: (series: Series) => void
}

type SortOrder = 'newest' | 'oldest'

export default function GallerySection({ series, onSelectSeries }: GallerySectionProps) {
  const [activeTag, setActiveTag] = useState<string>('全部')
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest')
  const { ref: headingRef, isVisible: headingVisible } = useScrollReveal<HTMLDivElement>()

  const allTags = useMemo(() => {
    const tags = new Set<string>()
    series.forEach((s) => s.tags.forEach((t) => tags.add(t)))
    return ['全部', ...Array.from(tags)]
  }, [series])

  const filtered = useMemo(() => {
    let list = [...series]
    if (activeTag !== '全部') {
      list = list.filter((s) => s.tags.includes(activeTag))
    }
    list.sort((a, b) =>
      sortOrder === 'newest'
        ? b.startYear - a.startYear
        : a.startYear - b.startYear
    )
    return list
  }, [series, activeTag, sortOrder])

  return (
    <section id="gallery" className="relative z-20 px-6 py-24 md:px-12 lg:px-20">
      <div
        ref={headingRef}
        className={`mb-16 transition-all duration-1000 ${
          headingVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        <p className="font-mono text-[10px] tracking-[0.3em] text-film-brown">SELECTED WORKS</p>
        <h2 className="mt-3 font-serif text-4xl font-light tracking-wide text-charcoal md:text-5xl">
          作品系列
        </h2>
      </div>

      {/* Filter & Sort */}
      <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-3">
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveTag(tag)}
              className={`px-4 py-1.5 font-sans text-xs tracking-wider transition-colors duration-300 ${
                activeTag === tag
                  ? 'bg-charcoal text-cream'
                  : 'border border-charcoal/20 bg-cream/80 text-charcoal backdrop-blur-sm hover:border-film-brown hover:text-film-brown'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] tracking-wider text-exif-gray">时间排序</span>
          <button
            onClick={() => setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))}
            className="font-sans text-xs tracking-wider text-charcoal underline decoration-film-brown/40 underline-offset-4 transition-colors hover:text-film-brown"
          >
            {sortOrder === 'newest' ? '最新优先' : '最早优先'}
          </button>
        </div>
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s, index) => (
            <div
              key={s.id}
              className={`${
                index === 0 ? 'md:col-span-2 lg:col-span-2' : ''
              } ${index === 3 ? 'lg:col-span-1' : ''}`}
            >
              <SeriesCard series={s} index={index} onSelect={onSelectSeries} />
            </div>
          ))}
        </div>
      ) : (
        <div className="py-24 text-center">
          <p className="font-serif text-xl text-charcoal/40">该分类下暂无作品</p>
        </div>
      )}
    </section>
  )
}
