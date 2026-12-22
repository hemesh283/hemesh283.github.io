import { useState } from 'react'
import { fineToGrossMg, grams, reconcile } from '../lib/goldEngine.js'

const ISSUED = 50000
const START = { piecesMg: 47700, scrapMg: 550, wastageBp: 300 }

function Slider({ label, value, shown, ...rest }) {
  return (
    <label className="slider">
      <span>{label}</span><output>{shown}</output>
      <input type="range" value={value} {...rest} />
    </label>
  )
}

export default function GoldLedger() {
  const [job, setJob] = useState(START)
  const [signed, setSigned] = useState({ jeweller: true, karigar: false })
  const r = reconcile({ issuedMg: ISSUED, ...job })
  const settled = signed.jeweller && signed.karigar

  // Changing a weight makes a new entry, so both sides have to sign again.
  const change = (key) => (e) => {
    setJob({ ...job, [key]: Number(e.target.value) })
    setSigned({ jeweller: false, karigar: false })
  }

  let verdict = 'This entry doesn\u2019t count yet. It needs both signatures.'
  if (settled && r.looksWrong) verdict = 'More gold came back than went out. Something was typed wrong.'
  else if (settled && r.excess > 0) verdict = `${grams(fineToGrossMg(r.excess))} of 22K is missing beyond the agreed wastage.`
  else if (settled) verdict = 'The loss is within the agreed wastage. Nothing to settle.'

  const pct = (mg) => `${Math.max(0, Math.min(100, (mg / r.issued) * 100))}%`

  return (
    <div className="demo ledger">
      <p className="demo-title">Job A-214: 50 g of 22K gold given to a goldsmith</p>
      <Slider label="Finished pieces returned" value={job.piecesMg} shown={grams(job.piecesMg)} min="44000" max="50000" step="50" onChange={change('piecesMg')} />
      <Slider label="Scrap returned" value={job.scrapMg} shown={grams(job.scrapMg)} min="0" max="3000" step="50" onChange={change('scrapMg')} />
      <Slider label="Agreed wastage" value={job.wastageBp} shown={`${(job.wastageBp / 100).toFixed(1)}%`} min="0" max="800" step="50" onChange={change('wastageBp')} />

      <div className="signatures">
        {[['jeweller', 'Jeweller'], ['karigar', 'Goldsmith']].map(([key, name]) => (
          <button key={key} aria-pressed={signed[key]} onClick={() => setSigned({ ...signed, [key]: !signed[key] })}>
            <span>{name}</span><b>{signed[key] ? 'Signed' : 'Sign'}</b>
          </button>
        ))}
      </div>

      <div className={settled ? 'result' : 'result waiting'}>
        <p className="verdict" aria-live="polite">{verdict}</p>
        <div className="balance" aria-hidden="true">
          <i className="returned" style={{ width: pct(r.returned) }} />
          <i className="allowed" style={{ width: pct(Math.min(Math.max(r.loss, 0), r.allowance)) }} />
          <i className="excess" style={{ width: pct(r.excess) }} />
        </div>
        <dl>
          <div><dt>Returned</dt><dd>{grams(r.returned)}</dd></div>
          <div><dt>Lost</dt><dd>{grams(r.loss)}</dd></div>
          <div><dt>Allowed</dt><dd>{grams(r.allowance)}</dd></div>
          <div><dt>Excess</dt><dd>{grams(r.excess)}</dd></div>
        </dl>
        <p className="note">Weights below the line are fine (pure) gold.</p>
      </div>
    </div>
  )
}
