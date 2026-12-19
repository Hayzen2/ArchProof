<script setup lang="ts">
import type { Investigation } from '../domain'
const w = useWorkspace(),
  q = useRoute().query
const id = ref(
  w.data.runs.find((r) => r.id === Number(q.run))?.project.id ?? w.data.projects[0]?.id ?? 0,
)
const runs = computed(() => w.data.runs.filter((r) => r.project.id === id.value && r.done))
const rid = ref(Number(q.run) || runs.value[0]?.id)
const run = computed(() => runs.value.find((r) => r.id === rid.value))
const checks = computed(() => run.value?.results.slice(0, run.value.done) ?? [])
const rule = ref(String(q.rule ?? checks.value[0]?.rule ?? ''))
const check = computed(() => checks.value.find((c) => c.rule === rule.value))
const disabled = computed(() => unavailable(id.value))
const question = ref('What explains this result?'),
  answer = ref<Investigation>()
const { step, running, cancelled, begin, stop } = useSimulation()
function review() {
  if (disabled.value || running.value || !question.value.trim() || !run.value || !check.value)
    return
  const a = w.investigate(run.value, check.value, question.value)
  a.doc = unavailable(id.value, true)
    ? undefined
    : w.data.documents[id.value]?.find((d) => d.guardian === check.value?.guardian)
  answer.value = a
  begin(a.activity.length, () => w.history.unshift(a))
}
function clear() {
  stop()
  cancelled.value = false
  answer.value = undefined
}
watch(id, () => (rid.value = runs.value[0]?.id), { flush: 'sync' })
watch(rid, () => (rule.value = checks.value[0]?.rule ?? ''), { flush: 'sync' })
watch([id, rid, rule], clear, { flush: 'sync' })
function restore(a: Investigation) {
  clear()
  rid.value = a.run
  rule.value = a.rule
  question.value = a.question
  answer.value = a
  step.value = a.activity.length
}
</script>
<template>
  <div class="stack">
    <PageHead
      title="AI review"
      subtitle="Read-only investigations · Verification results stay unchanged."
    />
    <div class="split">
      <div class="stack">
        <form class="panel pad stack" @submit.prevent="review">
          <ProjectSelect v-model="id" /><template v-if="run && check"
            ><label
              >Verification run<select v-model="rid">
                <option v-for="r in runs" :key="r.id" :value="r.id">VR-{{ r.id }}</option>
              </select></label
            >
            <label
              >Finding<select v-model="rule" class="finding">
                <option v-for="c in checks" :key="c.rule" :value="c.rule">
                  {{ c.rule }} · {{ c.title }}
                </option>
              </select></label
            >
            <label
              >Investigation question<textarea
                v-model="question"
                :readonly="running"
                required
                rows="3"
              />
            </label>
            <p v-if="disabled">{{ disabled }}</p>
            <button v-if="running" type="button" @click="stop">Cancel investigation</button
            ><button v-else class="primary" :disabled="!!disabled || !question.trim()">
              Investigate
            </button></template
          >
          <p v-else>Run verification to collect evidence.</p>
        </form>
        <section>
          <h2>Investigation history</h2>
          <button
            v-for="(a, i) in w.history.filter((x) => runs.some((r) => r.id === x.run))"
            :key="i"
            class="line"
            @click="restore(a)"
          >
            {{ a.rule }} · {{ a.question }}</button
          ><small v-if="!w.history.length">No saved investigations this session.</small>
        </section>
      </div>
      <article v-if="run && check" class="panel pad stack">
        <div class="between">
          <h2>Verification evidence</h2>
          <StateMark :value="check.status" />
        </div>
        <p>{{ check.actual }}</p>
        <NuxtLink :to="linkTo(run, check.rule)">Inspect {{ check.rule }} evidence</NuxtLink>
        <template v-if="answer"
          ><h2>{{ answer.question }}</h2>
          <details open>
            <summary aria-live="polite">
              {{ cancelled ? 'Cancelled' : running ? 'Investigating' : 'Tool activity' }} ·
              {{ step }} / {{ answer.activity.length }}
            </summary>
            <p v-for="a in answer.activity.slice(0, step)" :key="a">{{ a }}</p>
          </details>
          <template v-if="!running && !cancelled"
            ><h3>Retrieved documentation</h3>
            <NuxtLink
              v-if="answer.doc"
              :to="{ path: '/knowledge', query: { project: id, file: answer.doc.file } }"
              >{{ answer.doc.title }}</NuxtLink
            >
            <p v-else>
              {{ unavailable(id, true) || 'No indexed reference. Interpretation is uncertain.' }}
            </p>
            <h3>AI interpretation · {{ w.settings.model }}</h3>
            <p>{{ answer.explanation }}</p>
            <h3>Recommendation</h3>
            <p>{{ answer.advice }}</p></template
          ></template
        >
      </article>
    </div>
  </div>
</template>

<style scoped>
form {
  container-type: inline-size;
}
@container (max-width: 360px) {
  /* Reserve both lines when a rule title wraps in a narrow panel. */
  .finding {
    min-height: calc(2lh + 14px);
  }
}
</style>
