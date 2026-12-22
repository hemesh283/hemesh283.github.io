import { memo, useEffect, useRef, useState } from 'react'
import { createSim, currentError, cutGps, restoreGps, routePath, step, toPoints } from '../lib/deadReckoning.js'

const SOUNDINGS = [
  [560, 60, 38], [700, 90, 52], [715, 330, 61], [520, 235, 24], [705, 545, 47],
  [505, 430, 19], [500, 650, 33], [300, 330, 6], [345, 90, 8], [265, 625, 5],
]

const COAST = 'M-20 -20H232C264 38 214 74 236 118C256 158 196 176 190 222C184 262 228 290 212 338C198 380 150 392 158 440C166 486 214 508 200 556C188 600 146 620 160 662C166 682 176 690 184 724H-20Z'

const Rose = () => (
  <g transform="translate(608 618) scale(.85)" className="rose">
    <circle r="62" /><circle r="46" />
    {Array.from({ length: 36 }, (_, i) => (
      <line key={i} y1="-62" y2={i % 9 === 0 ? -46 : -55} transform={`rotate(${i * 10})`} />
    ))}
    <path d="M0 -40L7 0H-7Z" className="rose-fill" /><path d="M0 40L7 0H-7Z" />
    <text y="-70" textAnchor="middle">N</text>
  </g>
)

// The sea, coast and soundings never change, so they only render once.
const Base = memo(() => (
  <>
    <rect width="760" height="700" className="deep" />
    <path d={COAST} className="shelf-2" />
    <path d={COAST} className="shelf-1" />
    <path d={COAST} className="land" />
    {SOUNDINGS.map(([x, y, d]) => <text key={`${x}${y}`} x={x} y={y} className="sounding">{d}</text>)}
    <Rose />
    <path d={routePath} className="route" />
  </>
))

export default function Chart() {
  const [sim, setSim] = useState(createSim)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const box = useRef(null)

  useEffect(() => {
    if (!playing) return
    let frame
    let last
    let visible = true
    const watcher = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    watcher.observe(box.current)
    const loop = (now) => {
      const dt = Math.min((now - (last ?? now)) / 1000, 0.05)
      last = now
      if (visible && dt > 0) setSim((s) => step(s, dt))
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(frame); watcher.disconnect() }
  }, [playing])

  const { real, est, gps, report } = sim
  const toggleGps = () => {
    setSim((s) => (s.gps ? cutGps(s) : restoreGps(s)))
    if (gps) setPlaying(true)
  }

  return (
    <div className="chart" ref={box}>
      <svg viewBox="0 0 760 700" preserveAspectRatio="xMidYMid slice" role="img"
        aria-label="A nautical chart with a vessel following a route. When GPS is cut, a second track shows its estimated position drifting away from the real one.">
        <Base />
        {sim.realTrack.length > 1 && <polyline points={toPoints(sim.realTrack)} className="track-real" />}
        {sim.estTrack.length > 1 && <polyline points={toPoints(sim.estTrack)} className="track-est" />}
        {report && (
          <line x1={report.end.real.x} y1={report.end.real.y} x2={report.end.est.x} y2={report.end.est.y} className="gap" />
        )}
        {!gps && <circle cx={est.x} cy={est.y} r={10 + sim.outage * 3.2} className="doubt" />}
        <g transform={`translate(${real.x} ${real.y}) rotate(${(real.heading * 180) / Math.PI})`} className={gps ? 'vessel' : 'vessel unseen'}>
          <path d="M15 0L-10 8L-5 0L-10 -8Z" />
        </g>
        {gps ? <circle cx={real.x} cy={real.y} r="21" className="fix" /> : <circle cx={est.x} cy={est.y} r="6" className="est" />}
      </svg>

      <div className="helm">
        <div className="helm-buttons">
          <button className={gps ? 'primary' : 'primary restore'} onClick={toggleGps}>{gps ? 'Cut the GPS' : 'Restore the GPS'}</button>
          <button className="quiet" onClick={() => setPlaying((p) => !p)}>{playing ? 'Pause' : 'Play'}</button>
        </div>
        <p className="readout">
          {!gps && <>No GPS for <b>{sim.outage.toFixed(0)} s</b>. The estimate is off by <b>{currentError(sim).toFixed(1)} m</b>.</>}
          {gps && report && <>GPS is back. After {report.seconds.toFixed(0)} s and {report.travelled.toFixed(0)} m without it, the estimate was <b>{report.error.toFixed(1)} m</b> off.</>}
          {gps && !report && <>The vessel has a GPS fix. Cut it and see how far dead reckoning drifts.</>}
        </p>
      </div>
    </div>
  )
}
