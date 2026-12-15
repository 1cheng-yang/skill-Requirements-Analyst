interface BookingBarProps {
  email: string
}

export default function BookingBar({ email }: BookingBarProps) {
  return (
    <a
      id="booking"
      href={`mailto:${email}?subject=${encodeURIComponent('预约拍摄咨询')}`}
      aria-label={`预约拍摄，联系 ${email}`}
      className="fixed bottom-0 left-0 right-0 z-40 flex h-12 items-center justify-center bg-charcoal/95 text-cream backdrop-blur-sm transition-colors duration-300 hover:bg-charcoal"
    >
      <span className="animate-soft-pulse font-sans text-xs tracking-[0.25em]">
        预约拍摄 · {email}
      </span>
    </a>
  )
}
