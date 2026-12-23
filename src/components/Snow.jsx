import { useEffect, useRef, useState } from 'react'
import './Snow.css'

const DECEMBER = 11 // months count from 0
const KEY = 'snow'
const REACH = 110 // how close the pointer must be to push a flake, in pixels
const PUFF = 16 // extra flakes thrown out by a click or tap
const PHONE = 700 // screens narrower than this get lighter snow

// It snows in December, unless the visitor turned it off or prefers less motion.
function startsOn() {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved) return saved === 'on'
  } catch { /* storage can be blocked; fall through to the default */ }
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

const newFlake = (width, height, fromTop) => {
  const size = (1.4 + Math.random() * 2.6) * (width < PHONE ? 0.8 : 1)
  return {
    x: Math.random() * width,
    y: fromTop ? -10 : Math.random() * height,
    size,
    fall: 14 + size * 11, // bigger flakes look closer, so they fall faster
    sway: Math.random() * Math.PI * 2,
    vx: 0, // speed from being pushed, which fades away
    vy: 0,
  }
}

function Flakes() {
  const canvas = useRef(null)

  useEffect(() => {
    const el = canvas.current
    const ctx = el.getContext('2d')
    let width, height, count, flakes, frame, last
    let pointer = null // { x, y, vx, vy }
    let scrollY = window.scrollY

    const resize = () => {
      // Phones hide the address bar while scrolling, which fires resize over and
      // over. The canvas is already sized for that, so only redo it on a real change.
      if (el.clientWidth === width && el.clientHeight === height) return
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = el.clientWidth
      height = el.clientHeight
      el.width = width * ratio
      el.height = height * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      count = width < PHONE ? Math.round(width / 28) : Math.min(110, Math.round(width / 14))
      flakes ??= []
      while (flakes.length < count) flakes.push(newFlake(width, height))
      flakes.length = count
    }

    // Moving the pointer sweeps nearby flakes along with it.
    const move = (e) => {
      const from = pointer ?? { x: e.clientX, y: e.clientY }
      pointer = { x: e.clientX, y: e.clientY, vx: e.clientX - from.x, vy: e.clientY - from.y }
      for (const f of flakes) {
        const dx = f.x - pointer.x
        const dy = f.y - pointer.y
        const distance = Math.hypot(dx, dy) || 1
        if (distance > REACH) continue
        const push = 1 - distance / REACH
        f.vx += ((dx / distance) * 45 + pointer.vx * 5) * push
        f.vy += ((dy / distance) * 45 + pointer.vy * 5) * push
      }
    }
    const leave = () => { pointer = null }

    // A click or tap throws out a puff of snow.
    const puff = (e) => {
      const amount = width < PHONE ? PUFF / 2 : PUFF
      for (let i = 0; i < amount && flakes.length < count + amount * 5; i++) {
        const angle = Math.random() * Math.PI * 2
        const speed = 90 + Math.random() * 190
        flakes.push({ ...newFlake(width, height), x: e.clientX, y: e.clientY, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 60 })
      }
    }

    // Scrolling slides the snow a little with the page. Bigger, closer flakes
    // slide further. It stops when the page stops, and flakes that leave one
    // edge come back on the other, so the snow never thins out.
    const followScroll = () => {
      const by = window.scrollY - scrollY
      if (!by) return
      scrollY = window.scrollY
      const span = height + 20
      for (const f of flakes) {
        const y = f.y + 10 - by * f.size * 0.09
        if (y < 0 || y > span) f.x = Math.random() * width
        f.y = (((y % span) + span) % span) - 10
      }
    }

    const draw = (now) => {
      const dt = Math.min((now - (last ?? now)) / 1000, 0.05)
      last = now
      followScroll()
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = '#ffffff'
      ctx.strokeStyle = 'rgba(94, 140, 168, 0.55)' // keeps flakes visible over white water
      ctx.lineWidth = 0.9
      flakes.forEach((f, i) => {
        const speed = Math.hypot(f.vx, f.vy)
        if (speed > 520) { f.vx *= 520 / speed; f.vy *= 520 / speed }
        f.sway += dt
        f.x += (Math.sin(f.sway) * 12 + f.vx) * dt
        f.y += (f.fall + f.vy) * dt
        const fade = Math.exp(-2.4 * dt)
        f.vx *= fade
        f.vy *= fade
        if (f.y > height + 10 || f.y < -60 || f.x > width + 20 || f.x < -20) {
          // Puff flakes leave for good. The rest start again from the top.
          if (flakes.length > count) { f.gone = true; return }
          flakes[i] = f = newFlake(width, height, true)
        }
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      })
      if (flakes.length > count) flakes = flakes.filter((f) => !f.gone)
      frame = requestAnimationFrame(draw)
    }

    resize()
    const events = { resize, pointermove: move, pointerdown: puff, pointerout: (e) => { if (!e.relatedTarget) leave() } }
    Object.entries(events).forEach(([name, fn]) => window.addEventListener(name, fn, { passive: true }))
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      Object.entries(events).forEach(([name, fn]) => window.removeEventListener(name, fn))
    }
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