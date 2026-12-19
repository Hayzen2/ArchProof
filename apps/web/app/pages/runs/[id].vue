<script setup lang="ts">
import { active } from '../../utils/display'
import { RotateCw, Square } from 'lucide-vue-next'
import { guardians } from '../../domain'
const w = useWorkspace()
const route = useRoute()
const run = computed(() => w.data.runs.find((r) => r.id === Number(route.params.id)))
const tab = ref('Checks')
const done = computed(() => run.value?.results.slice(0, run.value.done) ?? [])
const busy = ref(false)
onMounted(() => {
  if (run.value && active(run.value)) w.follow(run.value)
})
async function rerun() {
  if (!run.value) return
  busy.value = true
  const { project, timeout, capture } = run.value
  try {
    await w.start({ project, timeout, capture, checks: project.checks })
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <div v-if="run" class="stack">
    <PageHead
      :title="'VR-' + run.id"
      :subtitle="run.project.name + ' · ' + stamp(run.start) + ' UTC'"
      ><StateMark :value="run.phase" /><button v-if="active(run)" @click="w.update(run, true)">
        <Square />Cancel</button
      ><button v-else :disabled="busy" @click="rerun"><RotateCw />Rerun</button></PageHead
    >
    <p v-if="run.phase === 'Failed'" role="alert">
      Execution stopped before completion. Check the timeout and rerun.
    </p>
    <section class="panel">
      <div class="bar">
        <h2>Guardian progress</h2>
        <span aria-live="polite"
          >{{ run.done }} of {{ run.results.length }} checks · {{ duration(run.seconds) }}</span
        >
      </div>
      <div class="guard pad">
        <div v-for="g in guardians.filter((x) => run?.project.checks.includes(x))" :key="g">
          <div class="between">
            <span class="row"><component :is="symbols[g]" />{{ g }}</span
            >{{ done.filter((c) => c.guardian === g).length }} /
            {{ run.results.filter((c) => c.guardian === g).length }}
          </div>
          <progress
            :aria-label="g"
            :value="done.filter((c) => c.guardian === g).length"
            :max="run.results.filter((c) => c.guardian === g).length"
          />
        </div>
      </div>
    </section>
    <div class="tabs">
      <button
        v-for="t in ['Checks', 'Findings', 'Timeline', 'Logs', 'Screenshots', 'Configuration']"
        :key="t"
        :aria-pressed="tab === t"
        @click="tab = t"
      >
        {{ t }}
      </button>
    </div>
    <pre v-if="tab === 'Configuration'">{{
      JSON.stringify(
        {
          snapshot: 'snap-' + run.id,
          project: run.project,
          timeout: run.timeout,
          capture: run.capture,
        },
        null,
        2,
      )
    }}</pre>
    <pre v-else-if="tab === 'Logs'">{{
      [run.phase, ...done.map((c) => c.rule + ' ' + c.status + ' ' + c.actual)].join('\n')
    }}</pre>
    <section v-else-if="tab === 'Timeline'" class="panel">
      <div class="bar">VR-{{ run.id }} · {{ run.phase }}</div>
      <div v-for="(c, i) in done" :key="c.rule" class="line wrap">
        Step {{ i + 1 }} · {{ c.title }}<StateMark :value="c.status" />
      </div>
    </section>
    <div v-else-if="!run.done && active(run)" class="panel pad" role="status">
      {{ run.phase === 'Queued' ? 'Waiting for execution' : 'Collecting the first check result' }}
    </div>
    <FindingList
      v-else
      :key="tab"
      :rows="
        done
          .filter(
            (c) =>
              tab === 'Checks' ||
              (tab === 'Screenshots' ? c.guardian === 'Experience' : c.status !== 'PASS'),
          )
          .map((check) => ({ check, run: run! }))
      "
    />
  </div>
  <p v-else>Run unavailable. <NuxtLink to="/runs">View runs</NuxtLink></p>
</template>
<style scoped>
.guard {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
  gap: 24px;
  padding-top: 4px;
}
progress {
  width: 100%;
  height: 8px;
  accent-color: var(--blue);
}
@media (min-width: 520px) and (max-width: 860px), (min-width: 900px) and (max-width: 1120px) {
  .guard {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
