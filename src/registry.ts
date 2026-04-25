import { FlowRegistration } from './types/registry'
import { dacChainRegistration } from './flows/dac-chain'
import { loginOkxRegistration } from './flows/login-okx'

const registrations: FlowRegistration[] = [
  loginOkxRegistration,
  dacChainRegistration,
]

export function listFlowRegistrations(): FlowRegistration[] {
  return registrations
}

export function getFlowRegistration(name: string): FlowRegistration | undefined {
  return registrations.find((item) => item.name === name)
}
