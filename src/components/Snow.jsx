import { useEffect, useRef, useState } from 'react'
import './Snow.css'

const DECEMBER = 11 // months count from 0
const KEY = 'snow'

// It snows in December, unless the visitor turned it off or prefers less motion.
function startsOn() {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved) return saved === 'on'
  } catch { /* storage can be blocked; fall through to the default */ }
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

const newFlake = (width, height, fromTop) => {
  const size = 1.4 + Math.random() * 2.6
  return {
    x: Math.random() * width,
    y: fromTop ? -10 : Math.random() * height,
    size,
    fall: 14 + size * 11, // bigger flakes look closer, so they fall faster
    sway: Math.random() * Math.PI * 2,
  }
}

function Flakes() {
  const canvas = useRef(null)

  useEffect(() => {
    const el = canvas.current
    const ctx = el.getContext('2d')
    let width, height, flakes, frame, last

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      el.width = width * ratio
      el.height = height * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      const count = Math.min(110, Math.round(width / 14))
      flakes ??= []
      while (flakes.length < count) flakes.push(newFlake(width, height))
      flakes.length = count
    }

    const draw = (now) => {
      const dt = Math.min((now - (last ?? now)) / 1000, 0.05)
      last = now
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = '#ffffff'
      ctx.strokeStyle = 'rgba(94, 140, 168, 0.55)' // keeps flakes visible over white water
      ctx.lineWidth = 0.9
      flakes.forEach((f, i) => {
        f.y += f.fall * dt
        f.sway += dt
        f.x += Math.sin(f.sway) * 12 * dt
        if (f.y > height + 10 || f.x > width + 20 || f.x < -20) flakes[i] = f = newFlake(width, height, true)
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      })
      frame = requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener('resize', resize)
    frame = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize) }
  }, [])

  return <canvas ref={canvas} className="snow" aria-hidden="true" />
}

export default function Snow() {
  const [on, setOn] = useState(startsOn)
  if (new Date().getMonth() !== DECEMBER) return null

  const toggle = () => {
    setOn(!on)
    try { localStorage.setItem(KEY, on ? 'off' : 'on') } catch { /* not saved, still works */ }
  }
  const label = on ? 'Stop the snow' : 'Let it snow'

  return (
    <>
      {on && <Flakes />}
      <button className="snow-switch" onClick={toggle} aria-label={label} title={label}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {[0, 60, 120].map((turn) => (
            <path key={turn} transform={`rotate(${turn} 12 12)`} d="M12 2v20M9 4l3 3 3-3M9 20l3-3 3 3" />
          ))}
          {on && <path className="slash" d="M3 21L21 3" />}
        </svg>
      </button>
    </>
  )
}