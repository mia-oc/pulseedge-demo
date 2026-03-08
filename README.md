# PulseEdge Demo

Mobile-first in-play microbet simulation demo built with Next.js, TypeScript, and Tailwind CSS.

## What is included

- Branded PulseEdge interface with custom app icon/favicon
- Start button and live initialisation flow
- Deterministic live simulation (single match)
- Top-down live arena visual with event markers
- Live event feed and ranked hot bets
- Expandable odds drawer with line items and movement indicators
- Bookmaker links from hot bets and drawer (open in a new tab)
- Below-fold stat-heavy microbet signal panel
- End-of-demo summary and restart flow

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Quality checks

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## Deployment to Vercel

Authenticated account is expected in CLI.

```bash
vercel --prod
```

If prompted, use defaults for framework and output settings.
