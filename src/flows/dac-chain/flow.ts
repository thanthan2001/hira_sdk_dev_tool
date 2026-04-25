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

async function clickFirstMatchByXpaths(
  browser: BrowserUtils<Config>,
  xpaths: string[],
  timeoutMs = 10000
): Promise<boolean> {
  const startedAt = Date.now()

  while (Date.now() - startedAt < timeoutMs) {
    for (const xpath of xpaths) {
      const exists = await browser.exists(xpath, 250)
      if (!exists) {
        continue
      }

      await browser.click(xpath, { waitTimeout: 250, delay: 200 })
      return true
    }

    await browser.sleep(250)
  }

  return false
}

async function clickOkxWalletInShadowDom(page: any): Promise<boolean> {
  const script = `
    (() => {
      const findElementInShadow = (root, selector, text) => {
        const candidates = root.querySelectorAll(selector);
        for (const item of candidates) {
          if ((item.textContent || '').trim() === text) {
            return item;
          }
        }

        const allChildren = root.querySelectorAll('*');
        for (const child of allChildren) {
          const shadowRoot = child.shadowRoot;
          if (!shadowRoot) {
            continue;
          }

          const foundInShadow = findElementInShadow(shadowRoot, selector, text);
          if (foundInShadow) {
            return foundInShadow;
          }
        }

        return null;
      };

      const okxWalletLabel = findElementInShadow(document.body, 'wui-text', 'OKX Wallet');
      if (!okxWalletLabel) {
        return false;
      }

      const clickable = okxWalletLabel.closest('button, [role="button"]') || okxWalletLabel;
      clickable.click();
      return true;
    })()
  `

  return page.evaluate(script)
}

export class DacChainFlow extends AntidetectBaseFlow<Config> {
  constructor(provider: AntidetectProvider = AntidetectProvider.GPM) {
    super(provider, new FlowLogger('DacChainFlow'), config)
  }

  async script(context: IScriptContext<Config>): Promise<undefined> {
    const browser = new BrowserUtils(context)
    const page = context.page

    try {
      const extensionId = await loginOkxWallet(page, {
        passphrase: context.profileInput.passOKX,
        postUnlockDelayMs: 0,
      })

      await browser.goto(context.globalInput.targetUrl)
      await browser.waitForElement('//button[text()="Connect"]', 15000)
      await browser.click('//button[text()="Connect"]', { waitTimeout: 15000, delay: 200 })

      await browser.waitForElement('//span[text()="WALLET"]', 10000)
      await browser.click('//span[text()="WALLET"]', { waitTimeout: 10000, delay: 200 })

      await browser.sleep(5000)

      const okxWalletClicked = await clickOkxWalletInShadowDom(page)
      if (!okxWalletClicked) {
        await browser.writeOutput('stepStatus', 'FAILED_OKX_OPTION_NOT_FOUND')
        await browser.screenshot('dac-chain-okx-option-not-found.png')
        return undefined
      }

      await browser.sleep(1200)

      const popupPage = await browser.activePopup({
        matcher: /okx|wallet|notification|chrome-extension/i,
        timeout: 15000,
      })

      if (!popupPage) {
        await browser.writeOutput('stepStatus', 'FAILED_OKX_POPUP_NOT_FOUND')
        await browser.screenshot('dac-chain-okx-popup-not-found.png')
        return undefined
      }

      const clickedConnect = await clickFirstMatchByXpaths(
        browser,
        [
          '//button[normalize-space()="Connect"]',
          '//div[normalize-space()="Connect"]',
          '//span[normalize-space()="Connect"]',
        ],
        12000
      )

      if (!clickedConnect) {
        await browser.writeOutput('stepStatus', 'FAILED_OKX_CONNECT_NOT_FOUND')
        await browser.screenshot('dac-chain-okx-connect-not-found.png')
        return undefined
      }

      await browser.activeDefault()

      await browser.sleep(300000)

      await browser.writeOutput('stepStatus', 'OKX_UNLOCKED')
      await browser.writeOutput('okxExtensionId', extensionId)
      return undefined
    } catch (error) {
      await browser.writeOutput('stepStatus', 'FAILED')
      await browser.screenshot('dac-chain-failed.png')
      throw error
    }
  }
}
