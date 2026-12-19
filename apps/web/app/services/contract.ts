import type {
  Project,
  Run,
  Workspace,
  Guardian,
  Check,
  Investigation,
  Journey,
  DocumentRecord,
} from '../domain'
export interface RunRequest {
  id: number
  project: Project
  checks: Guardian[]
  timeout: number
  capture: boolean
}
export interface Goal {
  goal: string
  account: string
  budget: number
  project: number
}
export interface Gateway {
  load(): Workspace
  save(project: Project): Promise<Project>
  remove(id: number): Promise<void>
  start(request: RunRequest): Promise<Run>
  advance(run: Run): Run
  cancel(run: Run): Run
  index(project: Project, signal: AbortSignal): Promise<DocumentRecord[]>
  investigate(run: Run, check: Check, question: string): Investigation
  explore(goal: Goal): Journey
  report(rows: { run: number; check: Check; project: Project }[]): Blob
}
