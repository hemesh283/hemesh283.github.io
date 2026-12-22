// The same whole-number formulas as FairGram's weight_engine.dart.
// Weights are milligrams, purity is parts per thousand (22K = 916),
// wastage is basis points (3% = 300). No decimals, so no rounding drift.

export const PURITY_22K = 916

export const fineMg = (grossMg, purity = PURITY_22K) =>
  Math.floor((grossMg * purity + 500) / 1000)

export const fineToGrossMg = (fine, purity = PURITY_22K) =>
  Math.floor((2 * fine * 1000 + purity) / (2 * purity))

export function reconcile({ issuedMg, piecesMg, scrapMg, wastageBp }) {
  const issued = fineMg(issuedMg)
  const returned = fineMg(piecesMg) + fineMg(scrapMg)
  const loss = issued - returned
  const allowance = Math.floor((issued * wastageBp + 5000) / 10000)
  const excess = Math.max(0, loss - allowance)
  return { issued, returned, loss, allowance, excess, looksWrong: loss < 0 }
}

export const grams = (mg) => `${mg < 0 ? '-' : ''}${(Math.abs(mg) / 1000).toFixed(3)} g`
