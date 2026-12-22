import { useEffect, useState } from 'react'
import { sendForgedRequests } from '../lib/rateLimiter.js'

const COUNT = 15

export default function ForgedRequests() {
  const [mode, setMode] = useState('append')
  const [results, setResults] = useState(() => sendForgedRequests(COUNT, 'append'))
  const [arrived, setArrived] = useState(COUNT)

  useEffect(() => {
    if (arrived >= COUNT) return
    const t = setTimeout(() => setArrived((n) => n + 1), 90)
    return () => clearTimeout(t)
  }, [arrived])

  const send = (nextMode) => {
    setMode(nextMode)
    setResults(sendForgedRequests(COUNT, nextMode))
    setArrived(0)
  }

  const done = arrived >= COUNT
  const blocked = results.filter((r) => r.status === 429).length

  return (
    <div className="demo requests">
      <p className="demo-title">15 requests, each with a different fake IP. The limit is 10.</p>
      <div className="switch" role="group" aria-label="What the proxy does with the forged address">
        <button aria-pressed={mode === 'append'} onClick={() => send('append')}>Apache default: append</button>
        <button aria-pressed={mode === 'overwrite'} onClick={() => send('overwrite')}>After my fix: overwrite</button>
      </div>
      <ol>
        {results.map((r, i) => (
          <li key={r.id} className={i < arrived ? `s${r.status}` : 'pending'}>
            <b>{i < arrived ? r.status : '\u00a0'}</b>
            <span>{i < arrived ? r.client : '\u00a0'}</span>
          </li>
        ))}
      </ol>
      <p className="verdict" aria-live="polite">
        {!done ? 'Sending\u2026' : blocked === 0
          ? 'Nothing was blocked. The API believed every fake address, so each request looked like a new visitor.'
          : `${blocked} were blocked, starting at the 11th. The API now sees the one real address behind them all.`}
      </p>
      <button className="primary" onClick={() => send(mode)} disabled={!done}>Send them again</button>
    </div>
  )
}
