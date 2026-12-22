import { memo, useEffect, useRef, useState } from 'react'
import { createSim, currentError, cutGps, restoreGps, routePath, step, toPoints } from '../lib/deadReckoning.js'

// Wide screens have land on the left. Phones have it along the top, so the
// page flows straight into the sea, and the route is turned on its side.
const SOUNDINGS = [
  [560, 60, 38], [700, 90, 52], [715, 330, 61], [520, 235, 24], [705, 545, 47],
  [505, 430, 19], [500, 650, 33], [300, 330, 6], [345, 90, 8], [265, 625, 5],
]

const COAST = 'M-20 -20H232C264 38 214 74 236 118C256 158 196 176 190 222C184 262 228 290 212 338C198 380 150 392 158 440C166 486 214 508 200 556C188 600 146 620 160 662C166 682 176 690 184 724H-20Z'

const PHONE_COAST = 'M160 -60V52C196 78 226 92 262 80C300 67 318 36 358 42C398 48 410 88 452 92C494 96 512 58 552 54C592 50 612 84 652 86C690 88 716 66 790 58V-60Z'
const PHONE_SOUNDINGS = [
  [250, 200, 8], [470, 172, 14], [668, 190, 11], [372, 330, 24], [560, 318, 38], [256, 470, 52], [676, 476, 61], [440, 505, 47],
]
const PHONE = '(max-width: 52rem)'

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
const Base = memo(({ phone }) => (
  <>
    <rect width="760" height="700" className="deep" />
    {['shelf-2', 'shelf-1', 'land'].map((layer) => (
      <path key={layer} d={phone ? PHONE_COAST : COAST} className={layer} />
    ))}
    {(phone ? PHONE_SOUNDINGS : SOUNDINGS).map(([x, y, d]) => <text key={`${x}${y}`} x={x} y={y} className="sounding">{d}</text>)}
    {!phone && <Rose />}
  </>
))

export default function Chart() {
  const [sim, setSim] = useState(createSim)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches)
  const box = useRef(null)

  useEffect(() => {
    const query = window.matchMedia(PHONE)
    const update = () => setPhone(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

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
      <svg viewBox={phone ? '225 20 500 515' : '0 0 760 700'} preserveAspectRatio="xMidYMid slice" role="img"
        aria-label="A nautical chart with a vessel following a route. When GPS is cut, a second track shows its estimated position drifting away from the real one.">
        <Base phone={phone} />
        <g transform={phone ? 'translate(478 345) rotate(-90) scale(.8) translate(-472 -325)' : undefined}>
        <path d={routePath} className="route" />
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
        </g>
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