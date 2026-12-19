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
export const reported = (r: Run) => r.results.slice(0, r.done)
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const two = (n: number) => String(n).padStart(2, '0')
/** Compact UTC start, e.g. "Dec 15 10:42". */
export const shortStamp = (n: number) => {
  const d = new Date(n)
  return `${months[d.getUTCMonth()]} ${d.getUTCDate()} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}`
}
/** Precise UTC timestamp, e.g. "2026-12-15 10:42:07 UTC". */
export const preciseStamp = (n: number) =>
  new Date(n).toISOString().slice(0, 19).replace('T', ' ') + ' UTC'
/** Position a top-layer popover against its trigger, flipping above when there is no room below. */
export function place(anchor: HTMLElement, pop: HTMLElement, align: 'start' | 'end' = 'end') {
  const a = anchor.getBoundingClientRect()
  const p = pop.getBoundingClientRect()
  const m = 8
  let left = align === 'end' ? a.right - p.width : a.left
  left = Math.min(Math.max(m, left), innerWidth - p.width - m)
  let top = a.bottom + 4
  if (top + p.height > innerHeight - m && a.top - p.height - 4 > m) top = a.top - p.height - 4
  Object.assign(pop.style, { inset: 'auto', top: top + 'px', left: left + 'px' })
}
