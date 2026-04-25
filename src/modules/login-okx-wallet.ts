export type OkxWalletLoginOptions = {
  passphrase: string
  extensionLookupTimeoutMs?: number
  initialDelayMs?: number
  postUnlockDelayMs?: number
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function getElementByXPath(page: any, xpath: string): Promise<any | null> {
  const handle = await page.evaluateHandle((rawXpath: string) => {
    return document.evaluate(rawXpath, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null)
      .singleNodeValue
  }, xpath)

  const element = handle.asElement()
  if (!element) {
    await handle.dispose()
    return null
  }

  return element
}

async function waitForXPath(page: any, xpath: string, timeoutMs = 10000): Promise<void> {
  await page.waitForFunction(
    (rawXpath: string) => {
      return Boolean(
        document.evaluate(rawXpath, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null)
          .singleNodeValue
      )
    },
    { timeout: timeoutMs },
    xpath
  )
}

async function typeByXPath(page: any, xpath: string, value: string): Promise<void> {
  const element = await getElementByXPath(page, xpath)
  if (!element) {
    throw new Error(`Could not find element by xpath: ${xpath}`)
  }

  await element.click({ clickCount: 3 })
  await page.keyboard.press('Backspace')
  await element.type(value, { delay: 20 })
}

async function clickByXPath(page: any, xpath: string): Promise<void> {
  const element = await getElementByXPath(page, xpath)
  if (!element) {
    throw new Error(`Could not find element by xpath: ${xpath}`)
  }

  await element.click()
}

async function resolveOkxExtensionId(page: any, timeoutMs: number): Promise<string> {
  const startedAt = Date.now()

  while (Date.now() - startedAt < timeoutMs) {
    const extensionId = await page.evaluate(async () => {
      const chromeApi = (window as any).chrome
      if (!chromeApi?.management?.getAll) {
        return null
      }

      const extensions = await chromeApi.management.getAll()
      const okx = extensions.find((item: any) => {
        return typeof item?.name === 'string' && item.name.includes('OKX')
      })

      return okx?.id ?? null
    })

    if (extensionId) {
      return extensionId
    }

    await delay(500)
  }

  throw new Error('Could not resolve OKX extension id from chrome.management.getAll()')
}

export async function loginOkxWallet(page: any, options: OkxWalletLoginOptions): Promise<string> {
  const {
    passphrase,
    extensionLookupTimeoutMs = 10000,
    initialDelayMs = 2500,
    postUnlockDelayMs = 300000,
  } = options

  if (!passphrase) {
    throw new Error('Missing OKX wallet passphrase')
  }

  await page.goto('chrome://extensions/', { waitUntil: 'domcontentloaded' })
  await delay(initialDelayMs)

  const okxExtensionId = await resolveOkxExtensionId(page, extensionLookupTimeoutMs)

  await page.goto(`chrome-extension://${okxExtensionId}/notification.html#/unlock`, {
    waitUntil: 'domcontentloaded',
  })

  const passwordInputXpath = '//input[@data-testid="okd-input"]'
  await waitForXPath(page, passwordInputXpath, 10000)
  await typeByXPath(page, passwordInputXpath, passphrase)

  const unlockButtonXpath = '//span[text()="Unlock"]'
  await waitForXPath(page, unlockButtonXpath, 10000)
  await clickByXPath(page, unlockButtonXpath)

  if (postUnlockDelayMs > 0) {
    await delay(postUnlockDelayMs)
  }

  return okxExtensionId
}
