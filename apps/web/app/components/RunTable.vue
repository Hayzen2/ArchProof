<script setup lang="ts">
import { active } from '../utils/display'
import { ChevronRight } from 'lucide-vue-next'
import type { Run } from '../domain'
defineProps<{ runs: Run[]; full?: boolean }>()
</script>
<template>
  <div>
    <div class="runrow labels">
      <span>Run</span><span>Project</span><span>Lifecycle</span><span>Guardians</span
      ><span>Results</span><span>Started · UTC</span><span>Duration</span>
    </div>
    <NuxtLink v-for="r in runs" :key="r.id" :to="'/runs/' + r.id" class="runrow">
      <code>VR-{{ r.id }}</code
      ><b>{{ r.project.name }}</b
      ><StateMark :value="r.phase" /><span class="row"
        ><component
          :is="symbols[g]"
          v-for="g in r.project.checks"
          :key="g"
          role="img"
          :aria-label="g"
      /></span>
      <span v-if="active(r)">{{ r.done }} / {{ r.results.length }} checks</span
      ><span v-else-if="!r.done">No results</span
      ><span v-else-if="r.results.slice(0, r.done).some((c) => c.status === 'FAIL')" class="FAIL"
        >{{ r.results.slice(0, r.done).filter((c) => c.status === 'FAIL').length }} failed</span
      ><span v-else
        >{{ r.results.slice(0, r.done).filter((c) => c.status === 'PASS').length }} passed</span
      >
      <span
        >{{ r.phase === 'Queued' ? 'Pending' : stamp(r.start)
        }}<small v-if="full && !active(r)">End {{ stamp(r.start + r.seconds * 1000) }}</small></span
      ><span>{{ duration(r.seconds) }}</span
      ><ChevronRight
    /></NuxtLink>
    <p v-if="!runs.length" class="pad">No matching runs.</p>
  </div>
</template>
