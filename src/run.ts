import { getFlowRegistration, listFlowRegistrations } from './registry'
import { parseCliArgs } from './utils/cli'

function printUsage() {
  console.log('Usage: pnpm dev -- --flow <flow-name> [--provider GPM|HIDEMIUM] [--excel ./profiles.xlsx]')
  console.log('       pnpm flow:list')
  console.log('')
  console.log('Examples:')
  console.log('  pnpm flow:list')
  console.log('  pnpm dev -- --flow demo-title --provider GPM')
  console.log('  pnpm dev -- --flow demo-login --provider GPM --excel ./profiles.xlsx')
}

async function main() {
  const args = parseCliArgs(process.argv.slice(2))

  if (args.list) {
    const flows = listFlowRegistrations()
    for (const flow of flows) {
      console.log(`- ${flow.name}: ${flow.description}`)
    }
    return
  }

  if (!args.flow) {
    printUsage()
    process.exitCode = 1
    return
  }

  const registration = getFlowRegistration(args.flow)
  if (!registration) {
    console.error(`Unknown flow: ${args.flow}`)
    printUsage()
    process.exitCode = 1
    return
  }

  const flow = registration.createFlow(args.provider)
  const runParams = await registration.createRunParams(flow, args)

  await flow.run(runParams)
  console.log(`Flow finished: ${registration.name}`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
