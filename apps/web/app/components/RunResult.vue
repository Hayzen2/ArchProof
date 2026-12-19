<script setup lang="ts">
import { CheckCircle, CircleX, AlertTriangle, CircleHelp, SkipForward } from 'lucide-vue-next'
import type { Outcome, Run } from '../domain'
import { reported } from '../utils/display'
const props = defineProps<{ run: Run }>()
const words: Record<Outcome, [string, string]> = {
  FAIL: ['failed', 'failed'],
  WARNING: ['warning', 'warnings'],
  PASS: ['passed', 'passed'],
  SKIPPED: ['skipped', 'skipped'],
  INCONCLUSIVE: ['inconclusive', 'inconclusive'],
}
const order: Outcome[] = ['FAIL', 'WARNING', 'PASS', 'SKIPPED', 'INCONCLUSIVE']
const icons = {
  FAIL: CircleX,
  WARNING: AlertTriangle,
  PASS: CheckCircle,
  SKIPPED: SkipForward,
  INCONCLUSIVE: CircleHelp,
}
const total = computed(() => props.run.results.length)
const counts = computed(() => {
  const c = { FAIL: 0, WARNING: 0, PASS: 0, SKIPPED: 0, INCONCLUSIVE: 0 } as Record<Outcome, number>
  for (const check of reported(props.run)) c[check.status]++
  return c
})
const label = (o: Outcome, n = counts.value[o]) => n + ' ' + words[o][n === 1 ? 0 : 1]
/** The most severe reported outcome leads; the rest follow as quieter text. */
const lead = computed(() => order.find((o) => counts.value[o]) ?? 'INCONCLUSIVE')
const rest = computed(() => order.filter((o) => o !== lead.value && counts.value[o]))
</script>
<template>
  <span v-if="run.phase === 'Running'" class="result">
    <progress
      class="checks"
      :value="run.done"
      :max="total"
      :aria-label="'VR-' + run.id + ' check progress'"
    /><span>{{ run.done }} / {{ total }} checks</span
    ><span v-if="counts.FAIL" class="FAIL">{{ label('FAIL') }} so far</span>
  </span>
  <span v-else-if="run.phase === 'Queued'" class="result muted">Not started</span>
  <span v-else-if="!run.done" class="result muted">No results</span>
  <span v-else class="result">
    <span class="mark" :class="lead"
      ><component :is="icons[lead]" aria-hidden="true" />{{ label(lead) }}</span
    ><span v-if="rest.length" class="tallies"
      ><HoverTip v-for="o in rest" :key="o" :text="label(o)" on="hover" :describe="false"
        ><span class="tally" :class="o"
          ><component :is="icons[o]" aria-hidden="true" /><span aria-hidden="true">{{
            counts[o]
          }}</span
          ><span class="sr-only">{{ label(o) }}</span></span
        ></HoverTip
      ></span
    ><span v-if="run.done < total" class="muted">{{ run.done }} of {{ total }} reported</span>
  </span>
</template>
