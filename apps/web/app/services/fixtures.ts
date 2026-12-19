import {
  guardians,
  type Check,
  type Project,
  type DocumentRecord,
  type Guardian,
  type Outcome,
  type Run,
  type Phase,
} from '../domain'
const rules: [Guardian, string, string, string, string, string, Outcome][] = [
  [
    'Architecture',
    'ARCH-21',
    'Circular module dependency',
    'Orders depends on Billing through a port only.',
    'Billing imports OrderService and closes the cycle.',
    'billing/InvoiceService.java:42',
    'FAIL',
  ],
  [
    'Architecture',
    'ARCH-34',
    'Controller boundaries',
    'Controllers call services only.',
    'OrderController calls OrderService.',
    'orders/OrderController.java:28',
    'PASS',
  ],
  [
    'Security',
    'SEC-12',
    'Viewer can issue refunds',
    'Only the finance role can create refunds.',
    'Authenticated viewer received HTTP 201.',
    'security/RefundPolicy.java:71',
    'FAIL',
  ],
  [
    'Security',
    'SEC-17',
    'Anonymous access',
    'Require a session for invoice reads.',
    'Anonymous request returned HTTP 401.',
    'security/InvoicePolicy.java:18',
    'PASS',
  ],
  [
    'Flow',
    'FLOW-8',
    'Order event delivery',
    'Publish OrderCreated within 2 seconds.',
    'Order persisted. The event arrived after 2.4 seconds.',
    'orders/OrderPublisher.java:93',
    'WARNING',
  ],
  [
    'Flow',
    'FLOW-16',
    'Invoice projection',
    'Record one invoice per order.',
    'Database observer unavailable.',
    'billing/InvoiceProjectionIntegrationSpecification.java:112',
    'INCONCLUSIVE',
  ],
  [
    'Experience',
    'UX-43',
    'Checkout action clipped',
    'Keep the submit action visible at 375px.',
    'The order summary covers the submit action.',
    'app/components/checkout/OrderConfirmationActionToolbar.vue:88',
    'FAIL',
  ],
  [
    'Experience',
    'UX-52',
    'Accessible checkout name',
    'Provide an accessible button name.',
    'The button is named Place order.',
    'app/pages/checkout.vue:52',
    'PASS',
  ],
  [
    'Experience',
    'UX-61',
    'Receipt comparison',
    'Compare with an approved receipt image.',
    'Baseline missing. Comparison skipped.',
    'app/pages/receipt.vue:16',
    'SKIPPED',
  ],
]
const passingEvidence: Record<string, string> = {
  'ARCH-21': 'Billing receives order data via BillingPort with no reverse import.',
  'SEC-12': 'Viewer received HTTP 403. Finance received HTTP 201.',
  'FLOW-8': 'OrderCreated arrived 840 ms after commit.',
  'FLOW-16': 'One invoice was recorded for order 721.',
  'UX-43': 'The submit action is visible at 375px and 1280px.',
  'UX-61': 'The receipt matches its approved baseline.',
}
export function results(checks: Guardian[], clean = false): Check[] {
  return rules
    .filter(([g]) => checks.includes(g))
    .map(([guardian, rule, title, expected, actual, source, status]) => {
      if (clean) {
        status = 'PASS'
        actual = passingEvidence[rule] ?? actual
        title =
          (
            {
              'SEC-12': 'Refund access restricted',
              'ARCH-21': 'Acyclic module dependencies',
              'UX-43': 'Checkout action visible',
            } as Record<string, string>
          )[rule] ?? title
      }
      return {
        guardian,
        rule,
        title,
        expected,
        actual,
        source,
        status,
        severity: status === 'FAIL' ? 'High' : status === 'WARNING' ? 'Medium' : 'Info',
      }
    })
}
export function documents(p: Project): DocumentRecord[] {
  return guardians.map((guardian, i) => ({
    guardian,
    title: [
      'ADR 14 · Module boundaries',
      'Refund access specification',
      'Order delivery contract',
      'Checkout accessibility',
    ][i]!,
    file:
      p.docs +
      '/' +
      ['adr/014-boundaries', 'spec/refunds', 'spec/events', 'spec/checkout'][i] +
      '.md',
    body: [
      'Billing consumes immutable order data through a port. Importing the order service directly creates a lifecycle dependency.',
      'Finance operators may create refunds. Viewers have read access only. Reject anonymous requests before resolving permissions.',
      'Publish the event after the transaction commits. Consumers expect one invoice per order within two seconds.',
      'Keep the primary action visible at narrow widths. Supply an accessible name and a reviewed baseline for each viewport.',
    ][i]!,
    example: [
      'interface BillingPort { void issue(OrderData order); }',
      'POST /refunds   role = FINANCE',
      'OrderCreated { orderId, total, currency }',
      'button[name="Place order"]',
    ][i]!,
  }))
}
export function seed() {
  const projects: Project[] = [
    'Atlas Commerce',
    'Ledger API',
    'Meridian Portal',
    'Northwind Sandbox',
  ].map((name, i) => ({
    id: i + 1,
    name,
    root:
      i === 3
        ? '/Users/engineering/workspaces/customer-experience/platform/experiments/northwind-sandbox'
        : '/workspace/' + name.toLowerCase().replace(' ', '-'),
    backend: 'services/api',
    frontend: 'apps/web',
    docs: 'docs',
    ai: i !== 1,
    checks: [...guardians],
  }))
  const runs: Run[] = Array.from({ length: 38 }, (_, i) => {
    const phase: Phase =
      i === 0
        ? 'Running'
        : i === 3
          ? 'Queued'
          : i === 5
            ? 'Cancelled'
            : i === 7
              ? 'Failed'
              : i === 9
                ? 'Partial'
                : 'Completed'
    const project = projects[[0, 0, 1, 2, 2, 1][i % 6]!]!
    const list = results(project.checks, i % 3 === 2 || i === 4)
    return {
      id: 1286 - i,
      project: { ...project },
      phase,
      start: Date.UTC(2026, 11, 15, 10, 42) - i * 2580000,
      seconds: phase === 'Queued' ? 0 : 35 + i * 7,
      results: list,
      done:
        phase === 'Completed' ? list.length : phase === 'Running' || phase === 'Partial' ? 4 : 0,
      timeout: 360,
      capture: true,
    }
  })
  return {
    projects,
    runs,
    documents: {
      1: documents(projects[0]!),
      2: documents(projects[1]!),
      3: documents(projects[2]!),
    },
  }
}
