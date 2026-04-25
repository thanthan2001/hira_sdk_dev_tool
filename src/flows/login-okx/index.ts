import { CliArgs, FlowRegistration } from '../../types/registry'
import { LoginOkxFlow } from './flow'

export const loginOkxRegistration: FlowRegistration = {
  name: 'login-okx',
  description: 'Unlock OKX wallet extension using passphrase',
  createFlow: (provider) => new LoginOkxFlow(provider),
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
