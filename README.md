# hemesh283.github.io

My portfolio, built with React and Vite. The look is borrowed from nautical charts, because dead reckoning is what one of my projects does.

Three small demos run in the page:

| Demo | File | What it shows |
|---|---|---|
| Dead reckoning | `src/lib/deadReckoning.js`, `src/components/Chart.jsx` | How a position estimate drifts without GPS. A simplified simulation, not output from Naviator |
| Gold ledger | `src/lib/goldEngine.js`, `src/components/GoldLedger.jsx` | FairGram's reconciliation formulas in whole milligrams, counted only when both sides sign |
| Forged requests | `src/lib/rateLimiter.js`, `src/components/ForgedRequests.jsx` | Why a proxy must overwrite `X-Forwarded-For` |

## Editing

- **Links, skills, recognition, smaller projects:** `src/data.js`
- **Main project text and experience:** `src/App.jsx`
- **Colours and layout:** `src/styles.css`
- **Resume:** replace `public/Hemesh_Prasad_Resume.pdf`. The site is public, so keep the phone number off this copy.

## Running it

```bash
npm install
npm run dev
```

Every push to `main` builds and deploys through `.github/workflows/deploy.yml`.
