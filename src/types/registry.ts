import { AntidetectProvider } from '@hira-core/sdk'

export type CliArgs = {
  flow?: string
  list: boolean
  provider: AntidetectProvider
  excelPath?: string
  profileColumn: string
  sheetIndex: number
}

export type FlowRegistration = {
  name: string
  description: string
  createFlow: (provider: AntidetectProvider) => any
  createRunParams: (flow: any, args: CliArgs) => Promise<any>
}
