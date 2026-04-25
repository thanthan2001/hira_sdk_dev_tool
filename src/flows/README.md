Each folder inside this directory is one flow (one keo).

Convention:
- config.ts: defineFlowConfig()
- flow.ts: class extends AntidetectBaseFlow
- index.ts: FlowRegistration with createFlow + createRunParams

This keeps all flows in one repo but still isolated by module.
