<script setup lang="ts">
import { Play, Search, SlidersHorizontal, X } from 'lucide-vue-next'
import { guardians, phases, outcomes } from '../../domain'
import type { Guardian, Phase, Outcome } from '../../domain'
import { place, reported } from '../../utils/display'
const w = useWorkspace()
const route = useRoute()
const router = useRouter()

const sorts = {
  Newest: 'Newest first',
  Oldest: 'Oldest first',
  Longest: 'Longest',
  Shortest: 'Shortest',
}
type Sort = keyof typeof sorts

/** Filters live in the URL so returning from a run restores the same view. */
const read = (k: string) => (typeof route.query[k] === 'string' ? (route.query[k] as string) : '')
const many = <T extends string>(k: string, allowed: readonly T[]) =>
  read(k)
    .split(',')
    .filter((v): v is T => (allowed as readonly string[]).includes(v))
const q = ref(read('q'))
const project = ref(read('project'))
const g = ref<Guardian[]>(many('guardian', guardians))
const phase = ref<Phase[]>(many('lifecycle', phases))
const status = ref<Outcome[]>(many('outcome', outcomes))
const sort = ref<Sort>(read('sort') in sorts ? (read('sort') as Sort) : 'Newest')
const page = ref(Math.max(1, Number(read('page')) || 1))
const size = computed(() => w.settings.pageSize)

watch([q, project, g, phase, status, sort], () => (page.value = 1), { deep: true })
watch(
  [q, project, g, phase, status, sort, page],
  () => {
    const query: Record<string, string> = {}
    if (q.value.trim()) query.q = q.value.trim()
    if (project.value) query.project = project.value
    if (g.value.length) query.guardian = g.value.join(',')
    if (phase.value.length) query.lifecycle = phase.value.join(',')
    if (status.value.length) query.outcome = status.value.join(',')
    if (sort.value !== 'Newest') query.sort = sort.value
    if (page.value > 1) query.page = String(page.value)
    router.replace({ query })
  },
  { deep: true },
)

const projects = computed(() => [...new Set(w.data.runs.map((r) => r.project.name))].sort())
const list = computed(() =>
  w.data.runs
    .filter(
      (r) =>
        matches('VR-' + r.id + ' ' + r.project.name, q.value) &&
        (!project.value || project.value === r.project.name) &&
        (!phase.value.length || phase.value.includes(r.phase)) &&
        (!g.value.length || r.project.checks.some((x) => g.value.includes(x))) &&
        (!status.value.length ||
          reported(r).some(
            (c) =>
              status.value.includes(c.status) && (!g.value.length || g.value.includes(c.guardian)),
          )),
    )
    .sort((a, b) =>
      sort.value === 'Newest'
        ? b.id - a.id
        : sort.value === 'Oldest'
          ? a.id - b.id
          : sort.value === 'Longest'
            ? b.seconds - a.seconds
            : a.seconds - b.seconds,
    ),
)
watch(list, () => {
  const last = Math.max(1, Math.ceil(list.value.length / size.value))
  if (page.value > last) page.value = last
})

const chips = computed(() => [
  ...g.value.map((v) => ({
    key: 'g' + v,
    group: 'Guardian',
    label: v,
    drop: () => (g.value = g.value.filter((x) => x !== v)),
  })),
  ...phase.value.map((v) => ({
    key: 'p' + v,
    group: 'Lifecycle',
    label: v,
    drop: () => (phase.value = phase.value.filter((x) => x !== v)),
  })),
  ...status.value.map((v) => ({
    key: 'o' + v,
    group: 'Outcome',
    label: v,
    drop: () => (status.value = status.value.filter((x) => x !== v)),
  })),
])
const filtered = computed(() => chips.value.length > 0 || !!project.value || !!q.value.trim())

const filterButton = ref<HTMLButtonElement>()
const filterPanel = ref<HTMLElement>()
const chipRow = ref<HTMLElement>()
function positioned(e: Event) {
  if ((e as ToggleEvent).newState === 'open' && filterButton.value && filterPanel.value)
    place(filterButton.value, filterPanel.value, 'start')
}
/** Keep focus in the chip row after removing a chip, else return it to Filters. */
async function remove(i: number) {
  chips.value[i]?.drop()
  await nextTick()
  const next = chipRow.value?.querySelectorAll<HTMLElement>('.chip')
  ;(next?.[Math.min(i, next.length - 1)] ?? filterButton.value)?.focus()
}
function clearFilters() {
  g.value = []
  phase.value = []
  status.value = []
}
function clearAll() {
  clearFilters()
  project.value = ''
  q.value = ''
}
</script>
<template>
  <div class="stack runs-page">
    <PageHead title="Verification runs"
      ><NuxtLink to="/runs/new" class="btn primary"
        ><Play aria-hidden="true" />Start verification</NuxtLink
      ></PageHead
    >
    <div class="toolbar" role="search" aria-label="Filter runs">
      <label class="searchbox"
        ><span class="sr-only">Search runs</span><Search aria-hidden="true" /><input
          v-model="q"
          type="search"
          placeholder="Run ID or project"
          aria-label="Search runs"
      /></label>
      <select v-model="project" aria-label="Project filter" class="projectpick">
        <option value="">All projects</option>
        <option v-for="p in projects" :key="p" :value="p">{{ p }}</option>
      </select>
      <button
        ref="filterButton"
        type="button"
        popovertarget="run-filters"
        aria-haspopup="dialog"
        class="filterbtn"
        :class="{ on: chips.length }"
        :aria-label="chips.length ? 'Filters, ' + chips.length + ' applied' : undefined"
      >
        <SlidersHorizontal aria-hidden="true" />Filters<span
          v-if="chips.length"
          class="count"
          aria-hidden="true"
          >{{ chips.length }}</span
        >
      </button>
      <label class="sortpick"
        ><span class="sr-only">Sort runs</span
        ><select v-model="sort" aria-label="Sort runs">
          <option v-for="(text, value) in sorts" :key="value" :value="value">{{ text }}</option>
        </select></label
      >
      <div
        id="run-filters"
        ref="filterPanel"
        popover
        role="dialog"
        aria-label="Run filters"
        class="filterpanel"
        @toggle="positioned"
      >
        <fieldset class="span">
          <legend>Guardian</legend>
          <div class="opts two">
            <label v-for="x in guardians" :key="x"
              ><input v-model="g" type="checkbox" :value="x" />{{ x }}</label
            >
          </div>
        </fieldset>
        <fieldset>
          <legend>Lifecycle <small>Execution state</small></legend>
          <div class="opts">
            <label v-for="x in phases" :key="x"
              ><input v-model="phase" type="checkbox" :value="x" />{{ x }}</label
            >
          </div>
        </fieldset>
        <fieldset>
          <legend>Outcome <small>Any reported check</small></legend>
          <div class="opts">
            <label v-for="x in outcomes" :key="x"
              ><input v-model="status" type="checkbox" :value="x" /><StateMark :value="x"
            /></label>
          </div>
        </fieldset>
        <div class="panelfoot span">
          <span aria-live="polite">{{ list.length }} {{ list.length === 1 ? 'run' : 'runs' }}</span>
          <button type="button" class="quiet" :disabled="!chips.length" @click="clearFilters">
            Clear filters
          </button>
        </div>
      </div>
    </div>
    <div v-if="chips.length" ref="chipRow" class="chips" aria-label="Applied filters" role="group">
      <button
        v-for="(c, i) in chips"
        :key="c.key"
        type="button"
        class="chip"
        :aria-label="'Remove filter ' + c.group + ': ' + c.label"
        @click="remove(i)"
      >
        <span class="muted">{{ c.group }}</span
        >{{ c.label }}<X aria-hidden="true" />
      </button>
      <button type="button" class="quiet clearall" @click="clearFilters">Clear all</button>
    </div>
    <section class="panel" aria-label="Run history">
      <RunTable
        :runs="list.slice((page - 1) * size, page * size)"
        :sort="sort"
        @sort="sort = $event as Sort"
      >
        <template #empty>
          <template v-if="w.data.runs.length">
            <p><b>No runs match these filters.</b></p>
            <p>Broaden the search or remove a filter to see more history.</p>
            <button v-if="filtered" type="button" @click="clearAll">
              Clear search and filters
            </button>
          </template>
          <template v-else>
            <p><b>No verification runs yet.</b></p>
            <p>Start a verification to record lifecycle, check progress and outcomes here.</p>
            <NuxtLink to="/runs/new" class="btn">Start verification</NuxtLink>
          </template>
        </template>
      </RunTable>
      <PageNav v-model="page" :total="list.length" :size="size" />
    </section>
  </div>
</template>
