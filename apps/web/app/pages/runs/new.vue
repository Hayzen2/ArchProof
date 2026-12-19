<script setup lang="ts">
import { Play } from 'lucide-vue-next'
import { guardians, type Guardian } from '../../domain'
const w = useWorkspace()
const id = ref(Number(useRoute().query.project) || w.data.projects[0]?.id || 0)
const project = computed(() => w.project(id.value))
const checks = ref<Guardian[]>([])
watch(project, (p) => (checks.value = [...(p?.checks ?? [])]), { immediate: true })
const timeout = ref(w.settings.timeout),
  capture = ref(w.settings.capture),
  busy = ref(false)
const modal = ref<{ open: () => void }>()
async function start() {
  if (!project.value || busy.value || !checks.value.length) return
  busy.value = true
  await w.start({
    project: project.value,
    checks: [...checks.value],
    timeout: timeout.value,
    capture: capture.value,
  })
}
</script>
<template>
  <div class="stack max-w-4xl">
    <PageHead
      title="Start verification"
      subtitle="Choose deterministic checks for one local snapshot. AI is optional."
    /><ProjectSelect v-model="id" />
    <form v-if="project" class="stack" @submit.prevent="modal?.open()">
      <section class="panel">
        <div class="bar">
          <h2>Guardians</h2>
          {{ checks.length }} selected
        </div>
        <label v-for="(g, i) in guardians" :key="g" class="line"
          ><input v-model="checks" type="checkbox" :value="g" /><component :is="symbols[g]" /><span
            >{{ g }} Guardian<small>{{
              [
                'Module cycles and controller boundaries',
                'Refund permissions and anonymous access',
                'Event delivery and invoice projection',
                'Responsive checkout, accessible names and receipt baseline',
              ][i]
            }}</small></span
          ></label
        >
      </section>
      <details class="panel pad">
        <summary>Execution settings · {{ timeout }} seconds</summary>
        <div class="pair">
          <label
            >Timeout in seconds<input
              v-model.number="timeout"
              type="number"
              min="3"
              max="900"
              required /></label
          ><label><input v-model="capture" type="checkbox" />Capture screenshots</label>
        </div>
      </details>
      <button class="primary justify-self-start" :disabled="!checks.length || busy">
        Review execution
      </button>
    </form>
    <ModalBox ref="modal" title="Confirm verification"
      ><p>{{ project?.name }} · {{ checks.join(', ') }}</p>
      <p>{{ timeout }} second timeout · Screenshots {{ capture ? 'on' : 'off' }}</p>
      <button class="primary" :disabled="busy" @click="start">
        <Play />Start simulated run
      </button></ModalBox
    >
  </div>
</template>
