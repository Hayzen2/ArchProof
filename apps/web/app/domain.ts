export const guardians = ['Architecture', 'Security', 'Flow', 'Experience'] as const
export type Guardian = (typeof guardians)[number]
export const outcomes = ['PASS', 'FAIL', 'WARNING', 'SKIPPED', 'INCONCLUSIVE'] as const
export type Outcome = (typeof outcomes)[number]
export const phases = ['Queued', 'Running', 'Completed', 'Cancelled', 'Failed', 'Partial'] as const
export type Phase = (typeof phases)[number]
export interface Project {
  id: number
  name: string
  root: string
  backend: string
  frontend: string
  docs: string
  ai: boolean
  checks: Guardian[]
}
export interface Check {
  guardian: Guardian
  rule: string
  title: string
  expected: string
  actual: string
  source: string
  status: Outcome
  severity: string
}
export interface Run {
  id: number
  project: Project
  phase: Phase
  start: number
  seconds: number
  results: Check[]
  done: number
  timeout: number
  capture: boolean
}
export interface DocumentRecord {
  title: string
  file: string
  body: string
  example: string
  guardian: Guardian
}
export interface Workspace {
  projects: Project[]
  runs: Run[]
  documents: Record<number, DocumentRecord[]>
}
export interface Settings {
  ai: boolean
  provider: string
  model: string
  embedding: string
  days: number
  limit: number
  timeout: number
  capture: boolean
  pageSize: number
}
export interface Step {
  action: string
  observation: string
  proposal: string
  screen: number
}
export interface Journey {
  steps: Step[]
  outcome: 'COMPLETED' | 'NOT_COMPLETED' | 'BLOCKED' | 'INCONCLUSIVE'
  reason: string
  advice: string
}
export interface Investigation {
  question: string
  run: number
  rule: string
  activity: string[]
  explanation: string
  advice: string
  doc?: DocumentRecord
}
