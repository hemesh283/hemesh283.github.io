// A fixed-window limiter like the one in the Product Catalog API,
// plus the two ways a proxy can treat X-Forwarded-For.

export const LIMIT = 10
export const REAL_IP = '203.0.113.7'

export function sendForgedRequests(count, proxyMode) {
  const seen = new Map()
  return Array.from({ length: count }, (_, i) => {
    const forged = `10.0.0.${i + 1}`
    const header = proxyMode === 'append' ? `${forged}, ${REAL_IP}` : REAL_IP
    // The API trusts its proxy and reads the leftmost address.
    const client = header.split(',')[0]
    const used = (seen.get(client) ?? 0) + 1
    seen.set(client, used)
    return { id: i + 1, client, status: used > LIMIT ? 429 : 200 }
  })
}
