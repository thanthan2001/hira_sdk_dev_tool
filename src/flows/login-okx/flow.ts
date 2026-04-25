import {
  AntidetectBaseFlow,
  AntidetectProvider,
  BrowserUtils,
  FlowLogger,
  IScriptContext,
} from '@hira-core/sdk'
import { loginOkxWallet } from '../../modules/login-okx-wallet'
import { config } from './config'

type Config = typeof config

export class LoginOkxFlow extends AntidetectBaseFlow<Config> {
  constructor(provider: AntidetectProvider = AntidetectProvider.GPM) {
    super(provider, new FlowLogger('LoginOkxFlow'), config)
  }

  async script(context: IScriptContext<Config>): Promise<undefined> {
    const browser = new BrowserUtils(context)

    try {
      const extensionId = await loginOkxWallet(context.page, {
        passphrase: context.profileInput.passOKX,
      })

      await browser.writeOutput('stepStatus', 'OKX_UNLOCKED')
      await browser.writeOutput('okxExtensionId', extensionId)
      return undefined
    } catch (error) {
      await browser.writeOutput('stepStatus', 'FAILED')
      await browser.screenshot('login-okx-failed.png')
      throw error
    }
  }
}
