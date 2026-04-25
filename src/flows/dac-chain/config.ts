import { defineFlowConfig } from '@hira-core/sdk'

export const config = defineFlowConfig({
  globalInput: [
    {
      key: 'targetUrl',
      label: 'Target URL',
      type: 'text',
      required: true,
      defaultValue: 'https://inception.dachain.io',
    },
  ],
  profileInput: [{ key: 'passOKX', label: 'OKX Passphrase', type: 'text', required: true }],
  output: [
    { index: 0, key: 'stepStatus', label: 'Step Status' },
    { index: 1, key: 'okxExtensionId', label: 'OKX Extension ID' },
  ],
})
