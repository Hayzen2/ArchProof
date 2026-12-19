<script setup lang="ts">
import { Play, Maximize2 } from 'lucide-vue-next'
const w = useWorkspace(),
  id = ref(w.data.projects[0]?.id ?? 0),
  goal = ref('Create a project'),
  account = ref('Synthetic owner'),
  budget = ref(6)
const disabled = computed(() => unavailable(id.value))
const { step, running, cancelled, begin, stop } = useSimulation()
function preview() {
  return w.explore({
    goal: goal.value,
    account: account.value,
    budget: budget.value,
    project: id.value,
  })
}
const journey = ref(preview()),
  selected = ref(0),
  sample = ref(true)
const count = computed(() => (sample.value ? journey.value.steps.length : step.value))
const current = computed(() => journey.value.steps[selected.value])
const image = computed(
  () =>
    '/step-' +
    (current.value?.screen ?? 0) +
    (current.value?.screen === 1 && journey.value.outcome === 'BLOCKED' ? '-blocked' : '') +
    '.png',
)
const modal = ref<{ open: () => void }>()
function start() {
  journey.value = preview()
  sample.value = false
  selected.value = 0
  begin(journey.value.steps.length, () => (selected.value = journey.value.steps.length - 1))
}
watch(step, (n) => (selected.value = Math.max(0, n - 1)))
watch(id, () => {
  stop()
  sample.value = false
  step.value = 0
  cancelled.value = false
})
</script>
<template>
  <div class="stack">
    <PageHead title="FirstRun" subtitle="Experience Guardian · Synthetic onboarding journey" />
    <form class="row items-end" @submit.prevent="start">
      <ProjectSelect v-model="id" /><label
        >Goal<select v-model="goal" :disabled="running">
          <option>Create a project</option>
          <option>Verify invitation</option>
        </select></label
      ><label
        >Test account<select v-model="account" :disabled="running">
          <option>Synthetic owner</option>
          <option>Restricted viewer</option>
        </select></label
      ><label
        >Action budget<input
          v-model.number="budget"
          class="w-24"
          type="number"
          required
          min="1"
          max="20"
          :disabled="running" /></label
      ><button v-if="running" type="button" @click="stop">Cancel journey</button
      ><button v-else class="primary" :disabled="!!disabled"><Play />Start journey</button>
    </form>
    <p v-if="disabled" role="status">{{ disabled }}</p>
    <div class="split">
      <section class="panel">
        <div class="bar">
          <h2>{{ sample ? 'Example journey' : 'Browser actions' }}</h2>
          <span role="status">{{
            running ? 'Running' : cancelled ? 'Cancelled' : count ? journey.outcome : 'Ready'
          }}</span>
        </div>
        <button
          v-for="(s, i) in journey.steps.slice(0, count)"
          :key="s.action"
          class="line"
          :aria-pressed="selected === i"
          @click="selected = i"
        >
          <span
            >{{ i + 1 }}. {{ s.action }}<small>{{ s.observation }}</small></span
          >
        </button>
        <p v-if="running && journey.steps[step]" class="pad">
          AI proposal · {{ journey.steps[step]?.proposal }}
        </p>
        <div v-if="!running && !cancelled && count" class="pad grid gap-3">
          <h3>Goal assertion</h3>
          <p>{{ journey.reason }}</p>
          <h3>Potential friction and recommendation</h3>
          <p>{{ journey.advice }}</p>
        </div>
      </section>
      <section v-if="count && current" class="panel">
        <div class="bar">
          <h2>Executed · {{ current.action }}</h2>
          <button aria-label="Enlarge screenshot" @click="modal?.open()"><Maximize2 /></button>
        </div>
        <img :src="image" width="920" height="540" :alt="current.observation" />
        <p class="pad">
          AI proposal · {{ current.proposal }}<br />Observed · {{ current.observation }}
        </p>
      </section>
    </div>
    <ModalBox ref="modal" title="Browser capture" class="large"
      ><div v-if="current" class="scroll">
        <img
          :src="image"
          width="920"
          height="540"
          class="max-w-none"
          :alt="current.observation"
        /></div
    ></ModalBox>
  </div>
</template>
<style scoped>
.large {
  width: min(96vw, 980px);
}
</style>
