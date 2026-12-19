import { Boxes, ShieldCheck, Workflow, MonitorCheck } from 'lucide-vue-next'
import type { Run } from '../domain'
export const symbols = {
  Architecture: Boxes,
  Security: ShieldCheck,
  Flow: Workflow,
  Experience: MonitorCheck,
}
export const active = (r: Run) => ['Running', 'Queued'].includes(r.phase)
export const stamp = (n: number) => new Date(n).toISOString().slice(5, 16).replace('T', ' ')
export const duration = (s: number) => Math.floor(s / 60) + 'm ' + (s % 60) + 's'
export const linkTo = (r: Run, rule: string) => '/reports?run=' + r.id + '&rule=' + rule
export const matches = (s: string, q: string) => s.toLowerCase().includes(q.trim().toLowerCase())
