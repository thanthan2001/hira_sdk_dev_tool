import { CliArgs, FlowRegistration } from '../../types/registry'
import { DacChainFlow } from './flow'

export const dacChainRegistration: FlowRegistration = {
  name: 'dac-chain',
  description: 'Connect wallet on DAC Chain and unlock OKX wallet',
  createFlow: (provider) => new DacChainFlow(provider),
  createRunParams: async (flow: any, args: CliArgs) => {
    let profileSettings: any[] = []

    if (args.excelPath) {
      const storage = flow.createExcelStorage(
        {
          inputFile: {
            filePath: args.excelPath,
            sheetIndex: args.sheetIndex,
            profileNameColumn: args.profileColumn,
            columns: {
              B: 'passOKX',
            },
          },
          outputFile: {
            filePath: args.excelPath,
            sheetIndex: args.sheetIndex,
            profileNameColumn: args.profileColumn,
            columns: {
              C: 'stepStatus',
              D: 'okxExtensionId',
            },
          },
        },
        process.cwd()
      )

      profileSettings = await storage.parseProfileSettings()
    } else {
      const passOKX = process.env.OKX_PASS
      if (!passOKX) {
        throw new Error('Missing OKX passphrase. Use --excel or set environment variable OKX_PASS.')
      }

      profileSettings = [flow.createProfileSetting('sample-gpm-profile', { passOKX })]
    }

    if (!profileSettings.length) {
      throw new Error('No profile settings found. Check Excel sheet index/columns and profile column.')
    }

    return flow.createRunParams({
      antidetect: {
        profileSettings,
      },
      globalInput: {
        targetUrl: 'https://inception.dachain.io',
      },
      execution: {
        concurrency: 1,
        delayBetweenProfilesMs: 1000,
        maxRetries: 1,
        keepOpenOnError: false,
      },
      window: {
        width: 1280,
        height: 720,
        scale: 1,
      },
    })
  },
}
