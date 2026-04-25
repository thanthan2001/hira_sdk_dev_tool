# Hira multi-flow source (Node.js + TypeScript)

Project template to run many Hira flows (many "keo") in one source.
Default provider is GPM.

## 1) Install

pnpm install

## 2) List available flows

pnpm flow:list

## 3) Run a flow

pnpm dev -- --flow demo-title --provider GPM
pnpm dev -- --flow demo-login --provider GPM --excel ./profiles.xlsx

## 4) Folder structure

src/
  flows/
    demo-login/
      config.ts
      flow.ts
      index.ts
    demo-title/
      config.ts
      flow.ts
      index.ts
  types/
    registry.ts
  utils/
    cli.ts
  registry.ts
  run.ts

## 5) Add a new flow (new keo)

1. Create new folder in src/flows/<flow-name>.
2. Add config.ts, flow.ts, index.ts.
3. Export one FlowRegistration from index.ts.
4. Register it in src/registry.ts.

## 6) Notes for GPM

- Keep provider as GPM in command or rely on default.
- Ensure GPM API is reachable (usually http://127.0.0.1:19995).
- If using Excel, map columns in each flow's index.ts.
