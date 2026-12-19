<script setup lang="ts">
import { Play } from 'lucide-vue-next'
import { guardians, phases, outcomes } from '../../domain'
const w = useWorkspace()
const q = ref(''),
  project = ref(''),
  g = ref(''),
  phase = ref(''),
  status = ref(''),
  sort = ref('Newest'),
  page = ref(1)
const size = computed(() => w.settings.pageSize)
watch([q, project, g, phase, status, sort], () => (page.value = 1))
const list = computed(() =>
  w.data.runs
    .filter(
      (r) =>
        matches('VR-' + r.id + ' ' + r.project.name, q.value) &&
        (!project.value || project.value === r.project.name) &&
        (!phase.value || phase.value === r.phase) &&
        (!g.value || r.project.checks.some((x) => x === g.value)) &&
        (!status.value ||
          r.results
            .slice(0, r.done)
            .some((c) => c.status === status.value && (!g.value || c.guardian === g.value))),
    )
    .sort((a, b) =>
      sort.value === 'Newest'
        ? b.id - a.id
        : sort.value === 'Oldest'
          ? a.id - b.id
          : b.seconds - a.seconds,
    ),
)
</script>
<template>
  <div class="stack">
    <PageHead title="Verification runs"
      ><NuxtLink to="/runs/new" class="btn primary"><Play />Start verification</NuxtLink></PageHead
    >
    <div class="row">
      <input
        v-model="q"
        aria-label="Search runs"
        placeholder="Search runs"
        type="search"
      /><FilterSelect
        v-model="project"
        label="projects"
        :items="[...new Set(w.data.runs.map((r) => r.project.name))]"
      /><FilterSelect v-model="g" label="Guardians" :items="guardians" /><FilterSelect
        v-model="phase"
        label="lifecycles"
        :items="phases"
      /><FilterSelect v-model="status" label="outcomes" :items="outcomes" /><select
        v-model="sort"
        aria-label="Sort runs"
      >
        <option>Newest</option>
        <option>Oldest</option>
        <option>Longest</option>
      </select>
    </div>
    <section class="panel">
      <RunTable :runs="list.slice((page - 1) * size, page * size)" full /><PageNav
        v-model="page"
        :total="list.length"
        :size="size"
      />
    </section>
  </div>
</template>
