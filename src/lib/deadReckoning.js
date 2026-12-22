// A small dead-reckoning simulation for the chart at the top of the page.
// While there is a fix, the estimate sits on the real position. Without one,
// it is carried forward from speed and heading alone. Both sensors are
// slightly wrong, so the error grows until the next fix.

const WAYPOINTS = [
  [600, 300], [645, 200], [580, 110], [455, 105], [385, 195],
  [430, 300], [370, 395], [300, 450], [370, 520], [490, 545],
  [610, 495], [630, 395],
]

const SPEED = 34 // chart units per second
const SPEED_ERROR = 1.05 // the speed sensor reads 5% fast
const GYRO_BIAS = 0.017 // radians per second of heading drift
export const METRES_PER_UNIT = 0.4
export const MAX_OUTAGE = 24 // seconds

const catmull = (a, b, c, d, t) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)

const route = (() => {
  const pts = []
  const n = WAYPOINTS.length
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => WAYPOINTS[(i + k + n) % n])
    for (let s = 0; s < 40; s++) {
      pts.push([catmull(a[0], b[0], c[0], d[0], s / 40), catmull(a[1], b[1], c[1], d[1], s / 40)])
    }
  }
  const lengths = [0]
  for (let i = 1; i <= pts.length; i++) {
    const p = pts[i % pts.length]
    const q = pts[i - 1]
    lengths.push(lengths[i - 1] + Math.hypot(p[0] - q[0], p[1] - q[1]))
  }
  return { pts, lengths, total: lengths[lengths.length - 1] }
})()

function positionAt(distance) {
  const d = distance % route.total
  let lo = 0
  let hi = route.lengths.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (route.lengths[mid] <= d) lo = mid
    else hi = mid
  }
  const p = route.pts[lo % route.pts.length]
  const q = route.pts[hi % route.pts.length]
  const f = (d - route.lengths[lo]) / (route.lengths[hi] - route.lengths[lo])
  return { x: p[0] + (q[0] - p[0]) * f, y: p[1] + (q[1] - p[1]) * f, heading: Math.atan2(q[1] - p[1], q[0] - p[0]) }
}

export const routePath =
  'M' + route.pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L') + 'Z'

export function createSim() {
  const start = positionAt(0)
  return { distance: 0, real: start, est: { x: start.x, y: start.y }, gps: true, outage: 0, realTrack: [], estTrack: [], report: null }
}

const errorMetres = (s) => Math.hypot(s.real.x - s.est.x, s.real.y - s.est.y) * METRES_PER_UNIT

export function cutGps(s) {
  const at = [s.real.x, s.real.y]
  return { ...s, gps: false, outage: 0, est: { x: at[0], y: at[1] }, realTrack: [at], estTrack: [at], report: null }
}

export function restoreGps(s) {
  const travelled = s.outage * SPEED * METRES_PER_UNIT
  const error = errorMetres(s)
  return { ...s, gps: true, report: { seconds: s.outage, travelled, error, end: { real: s.real, est: s.est } } }
}

export function step(s, dt) {
  const distance = s.distance + SPEED * dt
  const real = positionAt(distance)
  if (s.gps) return { ...s, distance, real, est: { x: real.x, y: real.y } }

  const outage = s.outage + dt
  const heading = real.heading + GYRO_BIAS * outage
  const est = {
    x: s.est.x + Math.cos(heading) * SPEED * SPEED_ERROR * dt,
    y: s.est.y + Math.sin(heading) * SPEED * SPEED_ERROR * dt,
  }
  const next = {
    ...s, distance, real, est, outage,
    realTrack: [...s.realTrack, [real.x, real.y]],
    estTrack: [...s.estTrack, [est.x, est.y]],
  }
  return outage >= MAX_OUTAGE ? restoreGps(next) : next
}

export const currentError = errorMetres
export const toPoints = (track) => track.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
