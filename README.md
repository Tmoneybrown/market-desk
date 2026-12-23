# Market Desk

Public trading and market dashboard for the 113-stock confluence scan, Batch 1 paper trades, crypto pulse, and strategy playbook.

Live site: [https://tmoneybrown.github.io/market-desk/](https://tmoneybrown.github.io/market-desk/)

## Data

The UI loads sanitized public JSON from `public/data/` at runtime:

- `manifest.json`
- `latest-scan.json`
- `paper-trades.json`
- `strategy-laws.json`
- `tits-gang-master-index.json`
- `crypto-market.json`

Daily updates only need to replace those files. The app fetches them with `import.meta.env.BASE_URL`, so GitHub Pages paths stay correct.

The desk loads daily public JSON from the `live-data` branch first, then falls back to the files bundled in `public/data/`. Open share and option marks refresh every 15 minutes during US market hours. The updater writes `live-marks.json` to `live-data` without removing the daily JSON files already on that branch, and the desk polls marks every 60 seconds. If a live file is missing, the bundled copy stays on screen.

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Pushes to `main` deploy `dist/` to GitHub Pages through `.github/workflows/deploy.yml`.

Educational paper-trading desk. Not financial advice.
