<script setup lang="ts">
import { Download } from 'lucide-vue-next'
import { guardians, outcomes } from '../domain'
const w = useWorkspace()
const q = useRoute().query
const search = ref(String(q.run ?? '')),
  guardian = ref(String(q.guardian ?? '')),
  status = ref(String(q.status ?? '')),
  severity = ref(''),
  project = ref(Number(q.project) || 0)
const rows = computed(() =>
  w.rows.filter(
    ({ run: r, check: c }) =>
      (!project.value || r.project.id === project.value) &&
      (!guardian.value || c.guardian === guardian.value) &&
      (!status.value || c.status === status.value) &&
      (!severity.value || c.severity === severity.value) &&
      matches([r.id, r.project.name, c.title, c.source, c.rule].join(' '), search.value),
  ),
)
function download() {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    w.report(rows.value.map(({ run, check }) => ({ project: run.project, run: run.id, check }))),
  )
  a.download = 'archproof-report.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
</script>
<template>
  <div class="stack">
    <PageHead title="Reports"
      ><button :disabled="!rows.length" @click="download"><Download />Export JSON</button></PageHead
    >
    <div class="row">
      <input
        v-model="search"
        type="search"
        placeholder="Search findings or run ID"
        aria-label="Search findings"
      /><select v-model="project" aria-label="Project">
        <option :value="0">All projects</option>
        <option v-for="p in w.data.projects" :key="p.id" :value="p.id">{{ p.name }}</option></select
      ><FilterSelect v-model="guardian" label="Guardians" :items="guardians" /><FilterSelect
        v-model="status"
        label="outcomes"
        :items="outcomes"
      /><FilterSelect v-model="severity" label="severities" :items="['High', 'Medium', 'Info']" />
    </div>
    <FindingList :key="[search, project, guardian, status, severity].join()" :rows="rows" />
  </div>
</template>
