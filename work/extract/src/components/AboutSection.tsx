import { useState } from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal.ts'
import { getResponsiveSizes, responsiveSrcSet } from '../utils/image.ts'

interface AboutSectionProps {
  portrait: string
  paragraphs: string[]
  signature?: string | null
  photographerName: string
}

export default function AboutSection({
  portrait,
  paragraphs,
  signature,
  photographerName,
}: AboutSectionProps) {
  const [portraitErrored, setPortraitErrored] = useState(false)
  const [signatureErrored, setSignatureErrored] = useState(false)
  const { ref: containerRef, isVisible } = useScrollReveal<HTMLElement>()

  return (
    <section
      id="about"
      ref={containerRef}
      className={`relative z-10 bg-cream px-6 py-24 transition-all duration-1000 md:px-12 lg:px-20 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      }`}
    >
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2 md:items-start md:gap-20">
        {/* Left portrait */}
        <div className="relative">
          <div className="aspect-[3/4] w-full overflow-hidden bg-charcoal">
            {portraitErrored || !portrait ? (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-warm-gray to-cream p-8 text-center">
                <p className="font-serif text-2xl font-light text-charcoal/40">
                  摄影师肖像
                </p>
                <p className="mt-3 font-mono text-[10px] tracking-wider text-charcoal/40">
                  暂无肖像照
                </p>
              </div>
            ) : (
              <img
                src={portrait}
                srcSet={responsiveSrcSet(portrait)}
                sizes={getResponsiveSizes()}
                alt="摄影师肖像"
                className="h-full w-full object-cover"
                loading="lazy"
                decoding="async"
                onError={() => setPortraitErrored(true)}
              />
            )}
          </div>
          <div className="absolute -bottom-4 -right-4 hidden h-24 w-24 border border-film-brown/30 md:block" />
        </div>

        {/* Right text */}
        <div className="flex flex-col justify-center">
          <p className="font-mono text-[10px] tracking-[0.3em] text-film-brown">ABOUT ME</p>
          <h2 className="mt-3 font-serif text-4xl font-light tracking-wide text-charcoal md:text-5xl">
            关于摄影师
          </h2>

          <div className="mt-10 space-y-8">
            {paragraphs.map((text, index) => (
              <p
                key={index}
                className="font-sans text-sm leading-[2] text-charcoal/80 md:text-base"
              >
                {text}
              </p>
            ))}
          </div>

          {/* Signature */}
          {signature && !signatureErrored ? (
            <div className="mt-12">
              <img
                src={signature}
                alt="签名"
                className="h-16 object-contain opacity-70"
                loading="lazy"
                decoding="async"
                onError={() => setSignatureErrored(true)}
              />
            </div>
          ) : (
            <div className="mt-12 font-serif text-3xl italic text-charcoal/30">
              {photographerName}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
