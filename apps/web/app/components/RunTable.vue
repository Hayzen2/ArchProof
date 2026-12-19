<script setup lang="ts">
import { ArrowDown, ArrowUp, ArrowDownUp } from 'lucide-vue-next'
import type { Run } from '../domain'
import { symbols, duration, shortStamp, preciseStamp } from '../utils/display'
/**
 * Verification runs as a compact table. The table merges related columns as its own
 * width shrinks (container queries) and is replaced by a labelled list on phones.
 * Pass `sort` to make Started and Duration headers sortable.
 */
const props = defineProps<{ runs: Run[]; sort?: string }>()
const emit = defineEmits<{ sort: [value: string] }>()
const router = useRouter()
const mounted = ref(false)
onMounted(() => (mounted.value = true))
const local = (n: number) =>
  new Date(n).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'medium' })
const pending = (r: Run) => r.phase === 'Queued'
const columns = {
  start: { desc: 'Newest', asc: 'Oldest' },
  time: { desc: 'Longest', asc: 'Shortest' },
} as const
function direction(col: keyof typeof columns) {
  if (props.sort === columns[col].desc) return 'descending'
  if (props.sort === columns[col].asc) return 'ascending'
  return 'none'
}
function toggle(col: keyof typeof columns) {
  emit('sort', props.sort === columns[col].desc ? columns[col].asc : columns[col].desc)
}
/** Rows open on click for pointer users; the Run ID link stays the keyboard target. */
function open(e: MouseEvent, r: Run) {
  const hit = (e.target as HTMLElement).closest('a, button, [tabindex], [popover]')
  if (hit && (!hit.isConnected || (e.currentTarget as HTMLElement).contains(hit))) return
  if (getSelection()?.toString()) return
  router.push('/runs/' + r.id)
}
</script>
<template>
  <div class="runs">
    <table class="runtable">
      <thead>
        <tr>
          <th scope="col" class="w-run">Run</th>
          <th scope="col" class="w-project c-project">Project</th>
          <th scope="col" class="w-guard c-guard">Guardians</th>
          <th scope="col" class="w-status">Status</th>
          <th scope="col" class="c-result">Result</th>
          <th scope="col" class="w-start" :aria-sort="sort ? direction('start') : undefined">
            <button v-if="sort" type="button" class="sorter" @click="toggle('start')">
              Started · UTC<component
                :is="
                  direction('start') === 'ascending'
                    ? ArrowUp
                    : direction('start') === 'descending'
                      ? ArrowDown
                      : ArrowDownUp
                "
                aria-hidden="true"
              /></button
            ><template v-else>Started · UTC</template>
          </th>
          <th scope="col" class="w-dur c-dur num" :aria-sort="sort ? direction('time') : undefined">
            <button v-if="sort" type="button" class="sorter" @click="toggle('time')">
              Duration<component
                :is="
                  direction('time') === 'ascending'
                    ? ArrowUp
                    : direction('time') === 'descending'
                      ? ArrowDown
                      : ArrowDownUp
                "
                aria-hidden="true"
              /></button
            ><template v-else>Duration</template>
          </th>
          <th scope="col" class="w-act"><span class="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="r in runs" :key="r.id" @click="open($event, r)">
          <td>
            <NuxtLink class="runid" :to="'/runs/' + r.id"
              ><code>VR-{{ r.id }}</code></NuxtLink
            ><span class="merged">{{ r.project.name }}</span>
          </td>
          <td class="c-project">
            <span class="proj">{{ r.project.name }}</span>
          </td>
          <td class="c-guard">
            <HoverTip on="focus" :describe="false"
              ><span
                class="guards"
                tabindex="0"
                role="img"
                :aria-label="'Guardians: ' + r.project.checks.join(', ')"
                ><HoverTip
                  v-for="g in r.project.checks"
                  :key="g"
                  :text="g"
                  on="hover"
                  :describe="false"
                  ><component :is="symbols[g]" aria-hidden="true" /></HoverTip></span
              ><template #tip>{{ r.project.checks.join(' · ') }}</template></HoverTip
            >
          </td>
          <td>
            <StateMark :value="r.phase" /><span class="merged2"><RunResult :run="r" /></span>
          </td>
          <td class="c-result"><RunResult :run="r" /></td>
          <td>
            <span v-if="pending(r)" class="muted">Pending</span>
            <HoverTip v-else
              ><template #default="{ describedby }"
                ><time
                  tabindex="0"
                  :datetime="new Date(r.start).toISOString()"
                  :aria-describedby="describedby"
                  >{{ shortStamp(r.start) }}</time
                ></template
              ><template #tip
                >{{ preciseStamp(r.start)
                }}<span v-if="mounted" class="tipline">Local · {{ local(r.start) }}</span></template
              ></HoverTip
            ><span class="merged">{{ pending(r) ? '' : duration(r.seconds) }}</span>
          </td>
          <td class="c-dur num">
            <span v-if="pending(r)" class="muted" aria-label="Not started">—</span
            ><template v-else>{{ duration(r.seconds) }}</template>
          </td>
          <td class="act"><RunActions :run="r" /></td>
        </tr>
      </tbody>
    </table>
    <ul class="runlist" aria-label="Verification runs">
      <li v-for="r in runs" :key="r.id">
        <div class="rl-head">
          <NuxtLink class="runid stretch" :to="'/runs/' + r.id"
            ><code>VR-{{ r.id }}</code></NuxtLink
          ><span class="proj">{{ r.project.name }}</span
          ><RunActions :run="r" />
        </div>
        <dl class="rl-grid">
          <div>
            <dt>Status</dt>
            <dd><StateMark :value="r.phase" /></dd>
          </div>
          <div>
            <dt>Duration</dt>
            <dd>{{ pending(r) ? 'Not started' : duration(r.seconds) }}</dd>
          </div>
          <div class="full">
            <dt>Result</dt>
            <dd><RunResult :run="r" /></dd>
          </div>
          <div>
            <dt>Started</dt>
            <dd>
              <span v-if="pending(r)">Pending</span
              ><time v-else :datetime="new Date(r.start).toISOString()">{{
                preciseStamp(r.start).slice(0, 16) + ' UTC'
              }}</time>
            </dd>
          </div>
          <div>
            <dt>Guardians</dt>
            <dd>{{ r.project.checks.join(', ') }}</dd>
          </div>
        </dl>
      </li>
    </ul>
    <div v-if="!runs.length" class="runs-empty">
      <slot name="empty"><p>No runs yet.</p></slot>
    </div>
  </div>
</template>
