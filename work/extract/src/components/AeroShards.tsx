import { useEffect, useRef } from 'react'

interface AeroShardsProps {
  shardColor?: string
  accentColor?: string
  density?: number
  speed?: number
}

interface Shard {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  angle: number
  vAngle: number
  vertices: { x: number; y: number }[]
  opacity: number
  color: string
  depth: number
}

function hexToRgb(hex: string) {
  const clean = hex.replace('#', '')
  const bigint = parseInt(clean, 16)
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  }
}

function createShard(
  width: number,
  height: number,
  shardColor: string,
  accentColor: string
): Shard {
  const size = Math.random() * 60 + 35
  const x = Math.random() * width
  const y = Math.random() * height
  const angle = Math.random() * Math.PI * 2
  const baseSpeed = Math.random() * 0.6 + 0.3
  const dir = Math.random() * Math.PI * 2
  const vertices = []
  const sides = Math.random() > 0.4 ? 3 : 4
  for (let i = 0; i < sides; i++) {
    const a = angle + (i / sides) * Math.PI * 2
    const r = size * (0.5 + Math.random() * 0.7)
    vertices.push({ x: Math.cos(a) * r, y: Math.sin(a) * r })
  }
  return {
    x,
    y,
    vx: Math.cos(dir) * baseSpeed,
    vy: Math.sin(dir) * baseSpeed,
    size,
    angle,
    vAngle: (Math.random() - 0.5) * 0.007,
    vertices,
    opacity: Math.random() * 0.35 + 0.45,
    color: Math.random() > 0.6 ? accentColor : shardColor,
    depth: Math.random() * 0.7 + 0.3,
  }
}

export default function AeroShards({
  shardColor = '#8B7355',
  accentColor = '#7A9E9F',
  density = 0.75,
  speed = 0.8,
}: AeroShardsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mouseRef = useRef({ x: -1000, y: -1000, down: false })
  const shardsRef = useRef<Shard[]>([])
  const rafRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      const area = canvas.width * canvas.height
      const count = Math.max(16, Math.floor((area / 22000) * density))
      shardsRef.current = Array.from({ length: count }, () =>
        createShard(canvas.width, canvas.height, shardColor, accentColor)
      )
    }

    const handleMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX
      mouseRef.current.y = e.clientY
    }
    const handleLeave = () => {
      mouseRef.current.x = -1000
      mouseRef.current.y = -1000
      mouseRef.current.down = false
    }
    const handleDown = () => {
      mouseRef.current.down = true
    }
    const handleUp = () => {
      mouseRef.current.down = false
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseleave', handleLeave)
    window.addEventListener('mousedown', handleDown)
    window.addEventListener('mouseup', handleUp)

    const shardRgb = hexToRgb(shardColor)
    const accentRgb = hexToRgb(accentColor)

    const animate = () => {
      const w = canvas.width
      const h = canvas.height
      ctx.clearRect(0, 0, w, h)

      const mouse = mouseRef.current

      shardsRef.current.forEach((shard) => {
        // Stream flow
        shard.x += shard.vx * speed * shard.depth
        shard.y += shard.vy * speed * shard.depth
        shard.angle += shard.vAngle * speed

        // Wrap around
        if (shard.x < -shard.size) shard.x = w + shard.size
        if (shard.x > w + shard.size) shard.x = -shard.size
        if (shard.y < -shard.size) shard.y = h + shard.size
        if (shard.y > h + shard.size) shard.y = -shard.size

        // Mouse interaction
        const dx = shard.x - mouse.x
        const dy = shard.y - mouse.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        const radius = 280 * shard.depth
        if (dist < radius && dist > 1) {
          const force = (1 - dist / radius) * 2.6
          if (mouse.down) {
            // hold to gather
            shard.vx -= (dx / dist) * force * 0.06
            shard.vy -= (dy / dist) * force * 0.06
          } else {
            // repel
            shard.vx += (dx / dist) * force * 0.09
            shard.vy += (dy / dist) * force * 0.09
          }
        }

        // Damping
        shard.vx *= 0.985
        shard.vy *= 0.985

        // Draw shard with glow
        ctx.save()
        ctx.translate(shard.x, shard.y)
        ctx.rotate(shard.angle)

        const rgb = shard.color === accentColor ? accentRgb : shardRgb
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, shard.size)
        gradient.addColorStop(
          0,
          `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${shard.opacity})`
        )
        gradient.addColorStop(
          0.55,
          `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${shard.opacity * 0.5})`
        )
        gradient.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`)

        ctx.beginPath()
        ctx.moveTo(shard.vertices[0].x, shard.vertices[0].y)
        for (let i = 1; i < shard.vertices.length; i++) {
          ctx.lineTo(shard.vertices[i].x, shard.vertices[i].y)
        }
        ctx.closePath()
        ctx.fillStyle = gradient
        ctx.shadowBlur = 36 * shard.depth
        ctx.shadowColor = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.65)`
        ctx.fill()

        ctx.restore()
      })

      rafRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseleave', handleLeave)
      window.removeEventListener('mousedown', handleDown)
      window.removeEventListener('mouseup', handleUp)
    }
  }, [shardColor, accentColor, density, speed])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 opacity-60 mix-blend-overlay"
      aria-hidden="true"
    />
  )
}
