<script setup lang="ts">
import { ChevronDown, Play } from 'lucide-vue-next'
import { outcomes } from '../domain'
import { summarizeRuns, runOutcome } from '../utils/overview'

const workspace = useWorkspace()
const filter = ref(0)
const labels = {
  PASS: 'passed',
  FAIL: 'failed',
  WARNING: 'warnings',
  SKIPPED: 'skipped',
  INCONCLUSIVE: 'inconclusive',
}
const runs = computed(() =>
  workspace.data.runs.filter((r) => !filter.value || r.project.id === filter.value),
)
const summary = computed(() => summarizeRuns(runs.value))
const expanded = ref(false)
const projectCounts = computed(() => {
  const counts = new Map<number, number>()
  for (const r of workspace.data.runs) counts.set(r.project.id, (counts.get(r.project.id) ?? 0) + 1)
  return counts
})
const selected = ref('')
const detail = ref<HTMLElement>()
async function inspect(key: string) {
  selected.value = key
  await nextTick()
  if (detail.value && detail.value.offsetWidth === detail.value.parentElement?.clientWidth) {
    detail.value.scrollIntoView({ block: 'nearest' })
  }
}
const current = computed(
  () => summary.value.findings.find((f) => f.key === selected.value) ?? summary.value.findings[0],
)
watch(filter, () => (selected.value = ''))
</script>

<template>
  <div class="inspection">
    <PageHead
      title="Overview"
      :subtitle="
        summary.total +
        (summary.total === 1 ? ' reported check' : ' reported checks') +
        ' across ' +
        runs.length +
        (runs.length === 1 ? ' run' : ' runs')
      "
    >
      <select v-model="filter" aria-label="Project">
        <option :value="0">All projects</option>
        <option v-for="p in workspace.data.projects" :key="p.id" :value="p.id">{{ p.name }}</option>
      </select>
      <NuxtLink
        v-if="workspace.data.projects.length"
        class="btn primary"
        :to="'/runs/new?project=' + filter"
        ><Play />Start verification</NuxtLink
      >
      <NuxtLink v-else class="btn primary" to="/projects">Register project</NuxtLink>
    </PageHead>

    <section aria-label="Verification summary" class="summary">
      <div class="distribution">
        <div v-if="summary.total" class="outcomes">
          <NuxtLink
            v-for="o in outcomes"
            :key="o"
            :to="{ path: '/reports', query: { status: o, project: filter } }"
          >
            <b :class="{ failure: o === 'FAIL' && summary.totals.FAIL }">{{ summary.totals[o] }}</b>
            {{ o === 'WARNING' && summary.totals[o] === 1 ? 'warning' : labels[o] }}
            <span v-if="o === 'PASS'">({{ summary.passRate }})</span>
          </NuxtLink>
        </div>
        <p v-else>No checks reported yet.</p>
        <button
          class="quiet"
          :aria-expanded="expanded"
          aria-controls="breakdown"
          @click="expanded = !expanded"
        >
          By Guardian <ChevronDown aria-hidden="true" />
        </button>
      </div>
      <div
        v-show="expanded"
        id="breakdown"
        class="scroll"
        role="region"
        aria-label="Checks by Guardian"
        tabindex="0"
      >
        <table>
          <thead>
            <tr>
              <th scope="col">Guardian</th>
              <th v-for="o in outcomes" :key="o" scope="col">{{ labels[o] }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="[guardian, counts] in summary.byGuardian" :key="guardian">
              <th scope="row">{{ guardian }}</th>
              <td v-for="o in outcomes" :key="o">
                <NuxtLink
                  v-if="counts[o]"
                  :aria-label="guardian + ' ' + counts[o] + ' ' + labels[o]"
                  :to="{ path: '/reports', query: { guardian, status: o, project: filter } }"
                  >{{ counts[o] }}</NuxtLink
                >
                <template v-else>0</template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section aria-labelledby="attention">
      <div class="section-head attention-head">
        <h2 id="attention">
          Needs attention <span>{{ summary.findings.length }}</span>
        </h2>
        <small>Latest result per project and rule</small>
        <NuxtLink :to="{ path: '/reports', query: { project: filter } }">View reports</NuxtLink>
      </div>
      <div v-if="current" class="findings">
        <div class="queue" role="group" aria-label="Latest failures and warnings by rule">
          <button
            v-for="{ key, check, run } in summary.findings"
            :key="key"
            :aria-pressed="current.key === key"
            aria-controls="inspection-detail"
            @click="inspect(key)"
          >
            <span :class="check.status === 'FAIL' ? 'failure' : 'warning'">{{
              check.status === 'FAIL' ? 'Failed' : 'Warning'
            }}</span>
            <span
              ><b>{{ check.title }}</b
              ><small>{{ run.project.name }} · {{ check.guardian }}</small></span
            >
            <code>{{ check.rule }}</code>
          </button>
        </div>
        <article id="inspection-detail" ref="detail" aria-live="polite" aria-atomic="true">
          <div class="between">
            <h3>{{ current.check.guardian }} Guardian</h3>
            <NuxtLink :to="'/runs/' + current.run.id"
              ><code>VR-{{ current.run.id }}</code></NuxtLink
            >
          </div>
          <dl>
            <dt>Expected</dt>
            <dd>{{ current.check.expected }}</dd>
            <dt>Observed</dt>
            <dd>{{ current.check.actual }}</dd>
          </dl>
          <code>{{ current.check.source }}</code>
          <NuxtLink class="evidence" :to="linkTo(current.run, current.check.rule)"
            >Inspect evidence</NuxtLink
          >
        </article>
      </div>
      <p v-else class="empty">
        {{
          summary.total
            ? 'No failures or warnings in the latest results.'
            : 'Start verification to collect findings.'
        }}
      </p>
    </section>

    <div class="context">
      <section aria-labelledby="recent">
        <div class="section-head">
          <h2 id="recent">Recent verification runs</h2>
          <NuxtLink to="/runs">All runs</NuxtLink>
        </div>
        <NuxtLink v-for="run in runs.slice(0, 5)" :key="run.id" class="run" :to="'/runs/' + run.id">
          <code>VR-{{ run.id }}</code>
          <b>{{ run.project.name }}</b>
          <span :class="{ failure: run.phase === 'Failed' }">{{ run.phase }}</span>
          <span>{{ runOutcome(run) }}</span>
          <time :datetime="new Date(run.start).toISOString()">{{
            run.phase === 'Queued' ? 'Pending' : stamp(run.start) + ' UTC'
          }}</time>
        </NuxtLink>
        <p v-if="!runs.length" class="empty">No runs for this project.</p>
      </section>
      <section aria-labelledby="registered">
        <div class="section-head">
          <h2 id="registered">Projects</h2>
          <NuxtLink to="/projects">All projects</NuxtLink>
        </div>
        <NuxtLink
          v-for="project in workspace.data.projects.slice(0, 5)"
          :key="project.id"
          class="project"
          :to="'/projects/' + project.id"
        >
          <b>{{ project.name }}</b
          ><span
            >{{ projectCounts.get(project.id) ?? 0 }}
            {{ projectCounts.get(project.id) === 1 ? 'run' : 'runs' }}</span
          >
        </NuxtLink>
        <p v-if="!workspace.data.projects.length" class="empty">No registered projects.</p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.inspection {
  display: grid;
  gap: 24px;
  container-type: inline-size;
  min-width: 0;
}
.inspection :deep(.heading p) {
  font-size: 13px;
  margin-top: 2px;
}
.summary {
  border-block: 1px solid var(--line);
}
.distribution,
.outcomes,
.section-head,
.project {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}
.distribution {
  padding: 8px 0;
}
.distribution button {
  color: var(--blue);
  font-size: 13px;
}
.distribution svg {
  transition: transform var(--mid);
}
.distribution button[aria-expanded='true'] svg {
  transform: rotate(180deg);
}
.outcomes {
  justify-content: flex-start;
  gap: 0 24px;
}
.outcomes a {
  display: flex;
  text-decoration: none;
  align-items: center;
  gap: 5px;
  min-height: 36px;
  font-weight: 400;
  color: var(--sub);
  font-size: 13px;
}
.outcomes b {
  font-size: 15px;
  color: var(--ink);
}
.outcomes span {
  font-weight: 500;
  color: var(--ink);
}
.outcomes a:hover,
.run:hover b,
.project:hover b {
  color: var(--blue);
}
.outcomes .failure,
.failure {
  color: var(--fail);
}
.warning {
  color: var(--warn);
}
#breakdown {
  background: var(--surface);
}
th:first-child {
  position: sticky;
  left: 0;
  background: var(--surface);
}
thead th::first-letter {
  text-transform: uppercase;
}
td a {
  display: inline-grid;
  min-width: 28px;
  min-height: 24px;
  align-items: center;
}
.section-head {
  padding-bottom: 12px;
  font-size: 13px;
}
#attention {
  font-size: 18px;
}
.attention-head small {
  margin-right: auto;
  margin-left: 8px;
}
#attention span {
  margin-left: 6px;
  font-weight: 450;
  color: var(--sub);
  font-size: 15px;
}
.findings,
.context {
  display: grid;
  align-items: start;
}
.findings {
  grid-template-columns: 1.35fr 1fr;
  background: var(--surface);
  border-block: 1px solid var(--line);
  align-items: stretch;
}
.queue {
  max-height: 360px;
  overflow: auto;
}
.queue button {
  /* The last row touches the scroll boundary, so even a 1px press would overflow. */
  transform: none;
  width: 100%;
  border-radius: 0;
  border: 0;
  padding: 12px 20px;
  display: grid;
  grid-template-columns: 68px 1fr auto;
  gap: 12px;
  align-items: center;
  text-align: left;
  font-size: 13px;
  min-height: 68px;
  color: var(--ink);
}
.queue button + button,
.run,
.project,
.empty {
  border-top: 1px solid var(--line);
}
.queue button[aria-pressed='true'] {
  background: var(--sel);
}
.queue b {
  font-size: 14px;
  display: block;
  margin-bottom: 2px;
}
.queue code,
article > code {
  font-size: 12px;
  color: var(--sub);
}
article {
  padding: 20px 24px;
  border-left: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: start;
  font-size: 13px;
}
article .between {
  width: 100%;
}
dt {
  font-size: 12px;
  color: var(--sub);
  margin-bottom: 2px;
}
dd + dt {
  margin-top: 12px;
}
.evidence {
  margin-top: auto;
}
.context {
  grid-template-columns: minmax(0, 2.2fr) minmax(240px, 1fr);
  gap: 36px;
}
.run,
.project {
  font-size: 13px;
  min-height: 46px;
  color: var(--sub);
  font-weight: 400;
  padding: 8px 0;
  transition: background var(--fast);
}
.run {
  display: grid;
  align-items: center;
  grid-template-columns: 76px 1.5fr 1fr 1.1fr 120px;
  gap: 12px;
}
.run b,
.project b {
  color: var(--ink);
  font-weight: 500;
}
.run code {
  color: var(--blue);
  font-size: 12px;
}
.run time {
  font-size: 12px;
  text-align: right;
}
.run:hover,
.project:hover {
  background: var(--soft);
  text-decoration: none;
}
.empty {
  padding: 20px 0;
}
@container (max-width:980px) {
  .context {
    grid-template-columns: 1fr;
    gap: 24px;
  }
  .findings {
    grid-template-columns: 1.15fr 1fr;
  }
  .queue button {
    padding: 12px;
    gap: 8px;
    grid-template-columns: 60px 1fr auto;
  }
  article {
    padding: 16px;
    gap: 12px;
  }
}
@container (max-width:740px) {
  .outcomes {
    gap: 0 14px;
  }
}
@container (max-width:680px) {
  .distribution {
    display: grid;
    gap: 4px;
  }
  .outcomes {
    gap: 0 16px;
  }
  .distribution button {
    justify-self: start;
    padding: 4px 0;
  }
  .findings {
    grid-template-columns: 1fr;
  }
  .queue {
    max-height: 300px;
  }
  article {
    border: 0;
    border-top: 1px solid var(--line);
    min-height: 272px;
  }
}
@container (max-width:600px) {
  .attention-head small {
    order: 1;
    flex-basis: 100%;
    margin: 0;
  }
  .attention-head {
    row-gap: 0;
  }
  .inspection :deep(.heading .row) {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
  }
  .inspection :deep(.heading select) {
    font-size: 14px;
    padding-inline: 8px;
  }
  .run {
    grid-template-columns: 1fr auto;
    gap: 4px 12px;
    padding-block: 12px;
  }
  .run b {
    grid-column: 1;
    grid-row: 1;
  }
  .run code {
    grid-row: 2;
  }
  .run time {
    grid-row: 3;
    grid-column: 1/-1;
    text-align: left;
  }
  .run span {
    text-align: right;
  }
  .queue button {
    grid-template-columns: 1fr auto;
    gap: 4px 8px;
  }
  .queue button span:nth-child(2) {
    grid-row: 1/3;
  }
  .queue button span:first-child {
    text-align: right;
  }
  .queue code {
    justify-self: end;
  }
  .queue b {
    font-size: 13px;
  }
  .outcomes {
    gap: 0 12px;
  }
  .outcomes a {
    min-height: 32px;
  }
}
@container (max-width:327px) {
  .inspection :deep(.heading .row) {
    grid-template-columns: 1fr;
  }
  .attention-head h2 {
    font-size: 16px;
  }
}
@media (max-width: 640px) {
  .inspection {
    gap: 16px;
  }
}
</style>
