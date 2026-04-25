# Hira SDK - Huong dan su dung

Tai lieu nay tong hop cach dung Hira SDK dua tren documentation chinh thuc cua `@hira-core/sdk` va `@hira-core/cli`.

## 1. Hira SDK la gi?

Hira SDK la bo cong cu de xay dung luong tu dong hoa trinh duyet cho moi profile anti-detect. Thu vien nay:

- Quan ly vong doi flow: mo profile, chay `script()`, dong profile.
- Bọc Puppeteer bang `BrowserUtils` de thao tac browser de dung va an toan hon.
- Ho tro provider anti-detect nhu GPM va Hidemium; GenLogin va AdsPower dang trong trang thai sap co theo docs.
- Ho tro doc/ghi Excel qua `ExcelStorage`.
- Ho tro dong goi flow thanh file `.hira` bang CLI.

## 2. Cau truc tong the

Mot flow Hira thuong gom 4 phan:

1. `defineFlowConfig()` - khai bao input/output.
2. Class flow ke thua `AntidetectBaseFlow`.
3. Method `script(context)` - noi viet logic tu dong hoa.
4. Runner / entrypoint - noi tao flow, gan provider, cau hinh Excel neu can, va goi `run()`.

## 3. Cach hoat dong cua flow

Vong doi chuan:

1. `run()` dieu phoi danh sach profile.
2. SDK mo browser profile qua anti-detect provider.
3. SDK goi `script(context)` cho tung profile.
4. Trong `script()`, ban dung `BrowserUtils` de di chuyen, click, type, doc text, ghi output.
5. Sau khi xong, SDK dong browser profile.
6. Neu co loi, SDK co the retry theo cau hinh.

Diem quan trong: thuong ban chi can implement `script()`. Phan mo dong profile, concurrency, retry, va xu ly mot so vong doi da duoc SDK xu ly.

## 4. Dat ten va file co ban

Mot project nho co the theo mau:

```text
my-flow/
├── src/
│   ├── config.ts
│   └── index.ts
├── package.json
└── tsconfig.json
```

Trong do:

- `config.ts`: khai bao input/output.
- `index.ts`: export default flow class.
- `package.json`: khai bao dependency.

## 5. Cai dat

Cai dat SDK runtime:

```bash
pnpm add @hira-core/sdk
```

Neu dong goi flow:

```bash
pnpm add -D @hira-core/cli
```

Docs cho biet `puppeteer-core` la peer dependency. Browser that se do provider anti-detect cung cap.

## 6. Flow config: `defineFlowConfig()`

Day la noi khai bao schema dau vao va dau ra.

### 6.1 Global input

Input dung chung cho tat ca profile, vi du:

- `targetUrl`
- `maxPages`
- `delay`

### 6.2 Profile input

Input rieng theo profile, vi du:

- `username`
- `password`
- `email`
- `token`

### 6.3 Output

Output la cac truong ket qua duoc luu theo profile, vi du:

- `loginStatus`
- `pageTitle`
- `cookies`

### 6.4 Kieu du lieu ho tro

- `text` -> string
- `number` -> number
- `boolean` -> boolean
- `select` -> string, co `options`
- `textarea` -> string

### 6.5 Vi du

```ts
import { defineFlowConfig } from '@hira-core/sdk'

export const config = defineFlowConfig({
  globalInput: [
    { key: 'targetUrl', label: 'Target URL', type: 'text', required: true },
    { key: 'maxPages', label: 'Max Pages', type: 'number', defaultValue: 5 },
  ],
  profileInput: [
    { key: 'email', label: 'Email', type: 'text', required: true },
    { key: 'password', label: 'Password', type: 'text', required: true },
  ],
  output: [
    { index: 0, key: 'loginStatus', label: 'Login Status' },
    { index: 1, key: 'pageTitle', label: 'Page Title' },
  ],
})
```

### 6.6 Tinh an toan kieu

Docs nhan manh `defineFlowConfig()` co the giup TypeScript:E

- phat hien trung key/label ngay luc compile.
- autocomplete cho `context.globalInput`, `context.profileInput`, va `writeOutput()`.

## 7. Class flow va `script(context)`

Flow thuong ke thua `AntidetectBaseFlow`.

```ts
import {
  AntidetectBaseFlow,
  AntidetectProvider,
  BrowserUtils,
  FlowLogger,
  IScriptContext,
} from '@hira-core/sdk'
import { config } from './config'

type Config = typeof config

export default class MyFlow extends AntidetectBaseFlow<Config> {
  constructor(provider: AntidetectProvider = AntidetectProvider.GPM) {
    super(provider, new FlowLogger('MyFlow'), config)
  }

  async script(context: IScriptContext<Config>) {
    const browser = new BrowserUtils(context)
    await browser.goto(context.globalInput.targetUrl)
  }
}
```

### 7.1 `AntidetectBaseFlow` vs `BaseFlow`

- `AntidetectBaseFlow`: dung khi lam viec voi anti-detect browsers.
- `BaseFlow`: dung cho browser setup custom.

Docs khuyen dung `AntidetectBaseFlow` cho da so truong hop.

### 7.2 `script(context)` la gi?

Day la noi chay logic cua moi profile. `context` chua:

- `browser`: Puppeteer Browser
- `page`: Puppeteer Page
- `profile`: thong tin profile anti-detect
- `index`: index profile trong queue
- `globalInput`: input chung
- `profileInput`: input rieng profile
- `output`: ket qua tu lan chay truoc
- `logger`: logger

## 8. Script context: tung thanh phan

### 8.1 `browser`

La `Browser` cua Puppeteer. Thuong dung thong qua `BrowserUtils`, nhung ban van co the goi truc tiep `context.browser` khi can.

Vi du:

```ts
const pages = await context.browser.pages()
const version = await context.browser.version()
```

### 8.2 `page`

La `Page` hien tai cua profile.

Vi du:

```ts
const url = context.page.url()
const title = await context.page.evaluate(() => document.title)
```

### 8.3 `profile`

Thong tin profile anti-detect hien tai, gom:

- `id`
- `name`
- `provider`
- `raw_proxy`
- `browser_type`
- `browser_version`
- `profile_path`
- `note`
- `created_at`

### 8.4 `index`

Chi so profile hien tai, bat dau tu 0.

### 8.5 `globalInput`

Input chung cho tat ca profile.

### 8.6 `profileInput`

Input rieng cua profile.

### 8.7 `output`

Output da luu tu lan chay truoc, co the dung de bo qua profile da xong.

### 8.8 `logger`

Logger de ghi log co cau truc:

- `info`
- `warn`
- `error`
- `success`
- `debug`

## 9. BrowserUtils: nhom chuc nang chinh

`BrowserUtils` la API cap cao bao boc Puppeteer.

### 9.1 Nhom dieu huong va cho trang

- `goto(url)` - di toi URL.
- `waitForNavigation()` - doi trang load xong.
- `sleep(ms)` - nghi trong x ms.
- `waitForElement(selector)` - doi element xuat hien.
- `exists(selector)` - kiem tra phan tu co ton tai khong.
- `getText(selector)` - doc text tu element.
- `screenshot(path)` - chup man hinh.

### 9.2 Nhom tac dong co ban

- `click(selector)` - click phan tu.
- `type(selector, value)` - nhap du lieu.
- `select(...)` - chon option trong `<select>` theo changelog v1.0.7.

### 9.3 Nhom lam viec voi frame va tab

- `activeIframe(selector)` - chuyen sang iframe.
- `activeMainFrame()` - quay ve frame chinh.
- `activeTab(index)` - chuyen sang tab theo chi so.
- `activeNewTab()` - chuyen sang tab moi mo gan nhat.
- `waitForNewTab(action)` - thuc hien action va doi tab moi.
- `waitForPopup(action)` - thuc hien action va doi popup.
- `activePopup(...)` - chuyen sang popup.
- `activeDefault()` - quay ve tab/mac dinh ban dau.

### 9.4 Nhom dong tab

- `closeCurrentTab()` - dong tab hien tai.
- `closeOtherTabs()` - dong cac tab khac.
- `closeAllTabs()` - dong tat ca tab.

### 9.5 Nhom ghi du lieu

- `writeOutput(key, value)` - ghi output cho profile.
- `writeProfileInput(key, value)` - ghi lai profile input.

### 9.6 Nhom log helpers

- `logProfileInput()` - log input cua profile.
- `logProfileOutput()` - log output cua profile.

### 9.7 Nhom utility khac

Docs changelog cho thay co them:

- `getPosition()` - lay toa do center/diem random trong bounds.
- click theo toa do `{ x, y }`.
- cuon trang ben trong container bang `scrollContainerDelta()` va `moveToContainer()`.
- `scrollToPosition('top' | 'bottom')`.
- `scrollElementIntoView(element)`.

## 10. Default timeout va cach dung

Docs mo ta mot so timeout mac dinh:

- `click` - co waitTimeout va delay mac dinh.
- `type` - thuc hien ngay neu khong truyen waitTimeout.
- `getText` - tra ve `null` neu khong co.
- `exists` - tra ve `false` neu khong co.
- `waitForElement` - tra ve `null` neu khong thay.
- `goto` - doi trang load.
- `waitForNavigation` - doi navigation.
- `screenshot` - soft-fail, khong nem loi.

Y nghia thuc te:

- Neu ban muon kiem soat chat, hay check return value.
- Neu ban muon flow khong bi crash, dung cac method soft-fail va xu ly ket qua `false` / `null`.

## 11. Mau flow co ban

```ts
async script(context: IScriptContext<Config>) {
  const browser = new BrowserUtils(context)
  const { targetUrl } = context.globalInput
  const { email, password } = context.profileInput

  await browser.goto(targetUrl)
  await browser.type('#email', email)
  await browser.type('#password', password)
  await browser.click('#login-btn')
  await browser.waitForNavigation()

  const loggedIn = await browser.exists('#dashboard', 10000)
  if (!loggedIn) {
    await browser.writeOutput('loginStatus', 'FAILED')
    await browser.screenshot('login-failed.png')
    return
  }

  const title = await browser.getText('h1')
  await browser.writeOutput('loginStatus', 'OK')
  await browser.writeOutput('pageTitle', title ?? 'N/A')
}
```

## 12. ExcelStorage

`ExcelStorage` dung de doc profile tu Excel va ghi ket qua tro lai file.

### 12.1 Vi tri khoi tao

Docs khuyen khoi tao o runner, khong dat trong flow class.

### 12.2 Cau hinh co ban

```ts
const storage = flow.createExcelStorage({
  inputFile: {
    filePath: './profiles.xlsx',
    sheetIndex: 0,
    profileNameColumn: 'A',
    columns: {
      B: 'email',
      C: 'password',
    },
  },
  outputFile: {
    filePath: './profiles.xlsx',
    sheetIndex: 0,
    profileNameColumn: 'A',
    columns: {
      D: 'loginStatus',
      E: 'pageTitle',
    },
  },
}, __dirname)
```

### 12.3 Cac ham chinh

- `parseProfileSettings()` - doc tat ca profile tu Excel.
- `writeOutputRow(profileName, key, value)` - ghi output vao dong profile.
- `writeProfileInputRow(profileName, key, value)` - ghi lai input vao Excel.
- `readOutputForProfile(profileName)` - doc output da co cua profile.

### 12.4 Co che auto-sync

Khi goi `writeOutput()` hoac `writeProfileInput()` trong `script()`:

1. Cap nhat `context.output` trong bo nho.
2. Gui len Hira Agent de hien thi UI.
3. Tu dong ghi sang Excel neu da cau hinh `ExcelStorage`.

### 12.5 Y nghia thuc te

- Rat hop neu ban chay theo lo profile.
- Co the resume tu trang thai cu.
- Co the dung cung mot file cho input va output neu map cot khac nhau.

## 13. Anti-detect providers

SDK co enum `AntidetectProvider`.

### 13.1 GPM Login

- Dong goi hoat dong.
- API mac dinh: `http://127.0.0.1:19995`
- Flow se goi API de mo profile, ket noi bang remote debugging, va dong profile sau khi xong.

### 13.2 Hidemium

- Ho tro san.
- API mac dinh: `http://127.0.0.1:2222`
- Flow se goi API de start profile, lay WebSocket debugger URL, ket noi qua Puppeteer, sau do dong profile.

### 13.3 GenLogin

- Docs ghi la dang "coming soon".
- Chua co adapter day du.

### 13.4 AdsPower

- Docs ghi la dang "coming soon".
- Chua co adapter day du.

## 14. Cach doi provider

Chi can doi tham so constructor:

```ts
const flow = new MyFlow(AntidetectProvider.GPM)
const flow2 = new MyFlow(AntidetectProvider.HIDEMIUM)
```

## 15. CLI: dong goi flow thanh `.hira`

CLI package: `@hira-core/cli`

### 15.1 Cai dat

```bash
pnpm add -D @hira-core/cli
```

### 15.2 Build

```bash
hira build [entry] [options]
```

Hoac:

```bash
npx hira build
```

### 15.3 Option chinh

- `-o, --output <path>` - duong dan output.
- `-n, --name <name>` - ten flow.
- `-v, --ver <version>` - version.
- `-d, --desc <text>` - mo ta.
- `-a, --author <name>` - tac gia.

### 15.4 Quy uoc thu muc

CLI co the tu nhan biet:

- ten flow tu thu muc cha.
- version tu thu muc `v1.0.0`.
- entry mac dinh la `index.ts`.

### 15.5 Quy trinh build

1. Bundle TypeScript.
2. Trich config tu `defineFlowConfig()`.
3. Minify, protect, compress.
4. Dong goi thanh `.hira`.
5. File co integrity checks.

## 16. Chay local va deploy

### 16.1 Chay local

- Tao runner `main.dev.ts`.
- Set up `ExcelStorage` neu can.
- Parse profile settings.
- Tao params qua `flow.createRunParams()`.
- Goi `flow.run(params)`.

### 16.2 Deploy

1. Build `.hira`.
2. Upload len Hira web platform.
3. Platform doc config embedded trong file.
4. Gan profile, concurrency, execution settings.
5. Chay flow.

## 17. Error handling

### 17.1 Retry

Neu `script()` nem error, SDK co the retry theo `maxRetries`.

### 17.2 `keepOpenOnError`

- `true`: giu cua so browser de debug.
- `false`: dong browser ngay.

### 17.3 Khong nen lam gi?

- Khong nen throw neu ban da xu ly xong va muon flow dung im lang.
- Neu muon retry, hay throw loi ro rang.

### 17.4 Best practices

- Kiem tra return value cua `click()`, `goto()`, `type()`.
- Dung `exists()` truoc khi click element khong chac co.
- Ghi output truoc khi throw neu muon giu partial result.
- Dung screenshot de debug.
- Khong dat timeout qua cao khong can thiet.

## 18. Concurrency

SDK ho tro chay nhieu profile song song.

### 18.1 Cau hinh

```ts
const params = {
  execution: {
    concurrency: 3,
    delayBetweenProfilesMs: 2000,
  },
}
```

### 18.2 Y nghia

- `concurrency`: so profile chay dong thoi.
- `delayBetweenProfilesMs`: do tre giua cac profile de giam rate limit.

### 18.3 Performance tips

- Bat dau voi `concurrency: 1`.
- Tang dan theo tai nguyen may.
- Theo doi RAM vi moi profile co the ton khong it bo nho.

## 19. Multi-flow project

Docs co mot mau project co nhieu flow va version.

### 19.1 Y tuong chinh

- Moi flow co thu muc rieng.
- Moi version co folder `v1.0.0`, `v1.1.0`.
- Code chung dat trong `shared/`.
- Runner co the chuyen flow bang import.

### 19.2 Loi ich

- De bao tri.
- Khong pha vo version cu.
- Co the build tung flow rieng.

## 20. AI Integration

Docs co file context cho AI de sinh code flow.

### 20.1 Dung de lam gi?

- Upload file rules vao AI assistant.
- Dua prompt mo ta flow muon tao.
- AI sinh ra config, flow class, script, runner dung pattern.

### 20.2 Noi dung co trong file context

- Tat ca exports cua `@hira-core/sdk`.
- `AntidetectProvider`.
- `defineFlowConfig()`.
- `IScriptContext`.
- `BrowserUtils`.
- `ExcelStorage`.
- Mau dev runner.
- Mau full flow.
- Project structure.
- Key rules.

## 21. Vi du quy trinh khuyen dung

1. Dinh nghia config.
2. Viet `script(context)`.
3. Test local voi runner + Excel.
4. Kiem tra output va retry.
5. Chon provider phu hop.
6. Build `.hira` bang CLI.
7. Deploy len Hira platform neu can.

## 22. Tom tat ngan gon

- `defineFlowConfig()` = schema input/output.
- `AntidetectBaseFlow` = xac dinh luong chay profile anti-detect.
- `script(context)` = noi viet logic automation.
- `BrowserUtils` = API thao tac browser.
- `ExcelStorage` = doc/ghi Excel.
- `AntidetectProvider` = chon GPM, Hidemium, hoac provider khac.
- CLI `hira build` = dong goi flow thanh `.hira`.

## 23. Ghi chu quan trong

- GPM va Hidemium la 2 provider duoc docs mo ta nhu san sang.
- GenLogin va AdsPower trong tai lieu hien tai con o trang thai dang phat trien.
- Thu vien nay phu hop cho automation theo profile, QA, scraping noi bo, va cac workflow hop phap co quyen truy cap.
