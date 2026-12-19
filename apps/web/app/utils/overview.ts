import { guardians, type Run, type Check } from '../domain'

function counts() {
  return { PASS: 0, FAIL: 0, WARNING: 0, INCONCLUSIVE: 0, SKIPPED: 0 }
}

export function summarizeRuns(runs: Run[]) {
  const totals = counts()
  const byGuardian = new Map(guardians.map((g) => [g, counts()]))
  const latest = new Map<string, { key: string; run: Run; check: Check }>()
  let total = 0
  for (const run of runs) {
    for (const check of run.results.slice(0, run.done)) {
      total++
      totals[check.status]++
      byGuardian.get(check.guardian)![check.status]++
      const key = [run.project.id, check.guardian, check.rule].join('/')
      // Run IDs increase on submission. An older failure can be superseded by any later result.
      if ((latest.get(key)?.run.id ?? -1) < run.id) latest.set(key, { key, run, check })
    }
  }
  const findings = [...latest.values()]
    .filter(({ check }) => check.status === 'FAIL' || check.status === 'WARNING')
    .sort(
      (a, b) =>
        Number(b.check.status === 'FAIL') - Number(a.check.status === 'FAIL') ||
        b.run.id - a.run.id,
    )
  return {
    total,
    totals,
    byGuardian,
    findings,
    passRate: total ? ((100 * totals.PASS) / total).toFixed(1) + '%' : null,
  }
}

export function runOutcome(run: Run) {
  const failed = run.results.slice(0, run.done).filter((c) => c.status === 'FAIL').length
  if (failed) return failed + ' failed'
  if (run.phase === 'Running') return run.done + ' of ' + run.results.length + ' checks'
  if (!run.done) return 'No results'
  const passed = run.results.slice(0, run.done).filter((c) => c.status === 'PASS').length
  return passed + ' of ' + run.done + ' passed'
}
