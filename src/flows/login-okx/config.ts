import { defineFlowConfig } from '@hira-core/sdk'

export const config = defineFlowConfig({
  globalInput: [],
  profileInput: [{ key: 'passOKX', label: 'OKX Passphrase', type: 'text', required: true }],
  output: [
    { index: 0, key: 'stepStatus', label: 'Step Status' },
    { index: 1, key: 'okxExtensionId', label: 'OKX Extension ID' },
  ],
})
