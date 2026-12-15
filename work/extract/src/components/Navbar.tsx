import { useEffect, useState } from 'react'

interface NavbarProps {
  photographerName: string
  onOpenImport: () => void
  onOpenSettings: () => void
}

export default function Navbar({
  photographerName,
  onOpenImport,
  onOpenSettings,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > window.innerHeight * 0.8)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navItems = [
    { label: '作品集', href: '#gallery' },
    { label: '关于', href: '#about' },
  ]

  const handleClick = (href: string) => {
    setMobileOpen(false)
    const target = document.querySelector(href)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const iconColor = scrolled ? 'text-charcoal' : 'text-cream'

  return (
    <nav
      aria-label="主导航"
      className={`fixed left-0 right-0 top-0 z-40 transition-all duration-500 ${
        scrolled ? 'bg-cream/90 py-4 shadow-sm backdrop-blur-sm' : 'bg-transparent py-6'
      }`}
    >
      <div className="flex items-center justify-between gap-4 px-6 md:px-12">
        <a
          href="#"
          onClick={(event) => {
            event.preventDefault()
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          className={`font-serif text-lg tracking-[0.15em] transition-colors ${
            scrolled ? 'text-charcoal' : 'text-cream'
          }`}
        >
          {photographerName}
        </a>

        <div className="flex items-center gap-4 md:gap-8">
          <div className="hidden items-center gap-8 md:flex">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(event) => {
                  event.preventDefault()
                  handleClick(item.href)
                }}
                className={`font-sans text-xs tracking-[0.2em] transition-colors hover:text-film-brown ${
                  scrolled ? 'text-charcoal/80' : 'text-cream/80'
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* 右上角功能栏 */}
          <div
            className={`flex items-center gap-1 border-l pl-3 ${
              scrolled ? 'border-charcoal/15' : 'border-cream/25'
            }`}
          >
            <button
              aria-label="打开导入图片窗口"
              title="导入图片"
              onClick={onOpenImport}
              className={`p-2 transition-colors hover:opacity-60 ${iconColor}`}
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <path d="M12 16V4m0 0L7 9m5-5 5 5" />
                <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
              </svg>
            </button>
            <button
              aria-label="打开设置"
              title="设置"
              onClick={onOpenSettings}
              className={`p-2 transition-colors hover:opacity-60 ${iconColor}`}
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06-2.83 2.83-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21h-4v-.08A1.7 1.7 0 0 0 8.98 19.3a1.7 1.7 0 0 0-1.87.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.62 15a1.7 1.7 0 0 0-1.56-1.03H3v-4h.08A1.7 1.7 0 0 0 4.7 8.98a1.7 1.7 0 0 0-.34-1.87l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 8.98 4.62 1.7 1.7 0 0 0 10 3.06V3h4v.08A1.7 1.7 0 0 0 15.02 4.7a1.7 1.7 0 0 0 1.87-.34l.06-.06 2.83 2.83-.06.06a1.7 1.7 0 0 0-.34 1.87 1.7 1.7 0 0 0 1.56 1.03H21v4h-.08A1.7 1.7 0 0 0 19.4 15Z" />
              </svg>
            </button>
            <button
              onClick={() => setMobileOpen((prev) => !prev)}
              className={`p-2 md:hidden ${iconColor}`}
              aria-label={mobileOpen ? '关闭导航' : '打开导航'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav"
          className="absolute left-0 right-0 top-full bg-cream/95 px-6 py-4 shadow-md backdrop-blur-sm md:hidden"
        >
          <div className="flex flex-col gap-4">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(event) => {
                  event.preventDefault()
                  handleClick(item.href)
                }}
                className="text-left font-sans text-sm tracking-[0.2em] text-charcoal/80 transition-colors hover:text-film-brown"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </nav>
  )
}
