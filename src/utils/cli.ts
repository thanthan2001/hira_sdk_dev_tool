import { AntidetectProvider } from '@hira-core/sdk'
import { CliArgs } from '../types/registry'

function getArgValue(args: string[], key: string): string | undefined {
  const index = args.findIndex((item) => item === key)
  if (index < 0 || index === args.length - 1) {
    return undefined
  }

  return args[index + 1]
}

function parseProvider(raw?: string): AntidetectProvider {
  if (!raw) {
    return AntidetectProvider.GPM
  }

  const normalized = raw.trim().toUpperCase()
  if (normalized === 'HIDEMIUM') {
    return AntidetectProvider.HIDEMIUM
  }

  return AntidetectProvider.GPM
}

export function parseCliArgs(argv: string[]): CliArgs {
  const flow = getArgValue(argv, '--flow')
  const provider = parseProvider(getArgValue(argv, '--provider'))
  const excelPath = getArgValue(argv, '--excel')
  const profileColumn = getArgValue(argv, '--profile-column') ?? 'A'
  const sheetIndexRaw = getArgValue(argv, '--sheet-index') ?? '0'
  const sheetIndex = Number(sheetIndexRaw)

  return {
    flow,
    list: argv.includes('--list'),
    provider,
    excelPath,
    profileColumn,
    sheetIndex: Number.isNaN(sheetIndex) ? 0 : sheetIndex,
  }
}
