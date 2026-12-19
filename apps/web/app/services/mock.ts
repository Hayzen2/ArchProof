import type { Gateway } from './contract'
import { seed, results, documents } from './fixtures'
const delay = () => new Promise((resolve) => setTimeout(resolve, 350))
export const mock: Gateway = {
  load: seed,
  async save(p) {
    await delay()
    return { ...p, name: p.name.trim(), checks: [...p.checks] }
  },
  async remove() {
    await delay()
  },
  async start({ id, project, timeout, capture, checks }) {
    await delay()
    return {
      id,
      project: { ...project, checks },
      timeout,
      capture,
      phase: 'Queued',
      start: Date.now(),
      seconds: 0,
      results: results(checks),
      done: 0,
    }
  },
  advance(run) {
    if (run.phase === 'Queued') return { ...run, phase: 'Running', start: Date.now() }
    if (run.phase !== 'Running') return run
    const seconds = run.seconds + 3,
      done = run.done + 1
    return {
      ...run,
      done,
      seconds,
      phase:
        seconds >= run.timeout ? 'Failed' : done === run.results.length ? 'Completed' : 'Running',
    }
  },
  cancel: (r) => ({ ...r, phase: 'Cancelled' }),
  async index(p, signal) {
    await delay()
    signal.throwIfAborted()
    if (!p.docs.trim() || p.docs === 'missing')
      throw Error('No readable documents. Check the documentation path.')
    return documents(p)
  },
  investigate(run, c, question) {
    return {
      question,
      run: run.id,
      rule: c.rule,
      activity: [
        'Read check ' + c.rule,
        'Inspect evidence at ' + c.source,
        'Retrieve ' + c.guardian + ' specification',
      ],
      explanation:
        c.status === 'INCONCLUSIVE' || c.status === 'SKIPPED'
          ? 'Insufficient evidence to determine behavior.'
          : c.status === 'PASS'
            ? 'Evidence matches the configured assertion.'
            : {
                Architecture: 'The reverse import appears to couple the two modules.',
                Security: 'The refund endpoint may be missing a role restriction.',
                Flow: 'Publication may be delayed after commit.',
                Experience: 'A fixed footer may overlap the submit action.',
              }[c.guardian],
      advice: {
        Architecture: 'Check the BillingPort boundary.',
        Security: 'Review role mapping for the refund operation.',
        Flow: 'Trace the commit and observer timestamps.',
        Experience: 'Review the narrow viewport capture.',
      }[c.guardian],
    }
  },
  explore({ goal, account, budget }) {
    const blocked = account === 'Restricted viewer',
      unknown = goal === 'Verify invitation'
    const steps = [
      {
        proposal: 'Find onboarding',
        action: 'Open workspace',
        observation: 'Empty workspace loaded.',
        screen: 0,
      },
      {
        proposal: 'Open creation form',
        action: 'Select New project',
        observation: blocked ? 'Permission denied.' : 'Name field available.',
        screen: 1,
      },
      {
        proposal: 'Name the project',
        action: 'Enter Atlas',
        observation: 'Create enabled.',
        screen: 2,
      },
      {
        proposal: 'Confirm creation',
        action: 'Select Create',
        observation: unknown
          ? 'Invitation observer unavailable.'
          : 'Atlas appears in the project list.',
        screen: 3,
      },
    ].slice(0, blocked ? Math.min(2, budget) : budget)
    return {
      steps,
      outcome:
        budget < 2
          ? 'NOT_COMPLETED'
          : blocked
            ? 'BLOCKED'
            : budget < 4
              ? 'NOT_COMPLETED'
              : unknown
                ? 'INCONCLUSIVE'
                : 'COMPLETED',
      reason:
        budget < 2
          ? 'Budget exhausted.'
          : blocked
            ? 'Role denied creation.'
            : budget < 4
              ? 'Budget exhausted before creation.'
              : unknown
                ? 'Invitation receipt unavailable.'
                : 'Project list contains Atlas.',
      advice: blocked
        ? 'Show required permissions before opening the form.'
        : 'Creation takes four actions. Offer a shortcut from the empty list.',
    }
  },
  report: (rows) => new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' }),
}
