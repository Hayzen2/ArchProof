<script setup lang="ts">
import { Play } from 'lucide-vue-next'
const w = useWorkspace(),
  route = useRoute()
const p = computed(() => w.project(Number(route.params.id)))
const modal = ref<{ open: () => void }>()
const busy = ref(false)
async function remove() {
  busy.value = true
  await w.remove(Number(route.params.id))
  await navigateTo('/projects')
}
</script>
<template>
  <div v-if="p" class="stack">
    <PageHead :title="p.name"
      ><ProjectEditor :project="p" /><NuxtLink class="btn primary" :to="'/runs/new?project=' + p.id"
        ><Play />Start verification</NuxtLink
      ></PageHead
    >
    <section class="panel pad stack">
      <h2>Verification configuration</h2>
      <dl class="pair">
        <div
          v-for="(label, key) in {
            root: 'Local codebase',
            backend: 'Backend',
            frontend: 'Frontend',
            docs: 'Documentation',
          }"
          :key="key"
        >
          <dt>{{ label }}</dt>
          <dd>
            <code>{{ p[key] }}</code>
          </dd>
        </div>
      </dl>
      <p>{{ p.checks.join(', ') }} · AI {{ p.ai ? 'enabled' : 'disabled' }}</p>
    </section>
    <section class="panel">
      <div class="bar">
        <h2>Recent runs</h2>
        <NuxtLink :to="'/reports?project=' + p.id">Previous findings</NuxtLink>
      </div>
      <RunTable :runs="w.data.runs.filter((r) => r.project.id === p?.id).slice(0, 6)" />
    </section>
    <button class="FAIL justify-self-start" @click="modal?.open()">Remove project</button
    ><ModalBox ref="modal" title="Remove project"
      ><p>
        Remove {{ p.name }} from this workspace? Run snapshots will remain. Local files are
        unaffected.
      </p>
      <button :disabled="busy" class="FAIL" @click="remove">Confirm removal</button></ModalBox
    >
  </div>
  <p v-else>Project unavailable. <NuxtLink to="/projects">View projects</NuxtLink></p>
</template>
