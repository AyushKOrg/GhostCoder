# GhostCoder

A React + Vite control room for a local desktop typing agent.

## Stack
- React 18 + Vite
- Lucide icons
- Local desktop agent API (planned at `http://127.0.0.1:8765`)

## Run the dashboard
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

The dashboard is a control surface. Actual desktop typing requires the separately installed local agent and explicit user activation. Hourly Git commits are scoped to a configured generated-output file and never stage unrelated working-tree changes.
