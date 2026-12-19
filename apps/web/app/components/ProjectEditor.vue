<script setup lang="ts">
import { guardians, type Project } from '../domain'
const { project = undefined } = defineProps<{ project?: Project }>()
const w = useWorkspace()
const modal = ref<{ open: () => void; close: () => void }>()
function initial(): Project {
  return project
    ? { ...project, checks: [...project.checks] }
    : {
        id:
          Math.max(
            0,
            ...w.data.projects.map((p) => p.id),
            ...w.data.runs.map((r) => r.project.id),
          ) + 1,
        name: '',
        root: '',
        backend: 'api',
        frontend: 'web',
        docs: 'docs',
        checks: [...guardians],
        ai: true,
      }
}
const draft = ref(initial()),
  error = ref(''),
  busy = ref(false)
function open() {
  draft.value = initial()
  error.value = ''
  modal.value?.open()
}
async function save() {
  if (busy.value) return
  const p = draft.value
  if (!p.name.trim() || !p.backend.trim() || !p.frontend.trim() || !p.docs.trim())
    error.value = 'Enter a name and all paths.'
  else if (!/^(?:[a-z]:[\\/]|\/).+/i.test(p.root))
    error.value = 'Enter an absolute local path, such as /workspace/store.'
  else if (!p.checks.length) error.value = 'Select at least one Guardian.'
  else if (
    w.data.projects.some(
      (x) => x.id !== p.id && x.name.toLowerCase() === p.name.trim().toLowerCase(),
    )
  )
    error.value = 'Choose a unique project name.'
  else {
    busy.value = true
    try {
      await w.save(p)
      modal.value?.close()
    } finally {
      busy.value = false
    }
  }
}
</script>
<template>
  <button :class="{ primary: !project }" :disabled="busy" @click="open">
    {{ project ? 'Edit project' : 'Register project' }}</button
  ><ModalBox ref="modal" :title="project ? 'Edit project' : 'Register project'"
    ><form class="grid gap-4" novalidate @submit.prevent="save">
      <label>Project name<input v-model="draft.name" required maxlength="90" /></label>
      <label
        >Local codebase path<input
          v-model.trim="draft.root"
          required
          placeholder="/workspace/store" /></label
      ><small>Configuration only. ArchProof does not read local files.</small>
      <div class="pair">
        <label>Backend path<input v-model="draft.backend" required /></label
        ><label>Frontend path<input v-model="draft.frontend" required /></label>
      </div>
      <label>Documentation path<input v-model="draft.docs" required /></label>
      <fieldset>
        <legend>Default Guardians</legend>
        <div class="row">
          <label v-for="g in guardians" :key="g"
            ><input v-model="draft.checks" type="checkbox" :value="g" />{{ g }}</label
          >
        </div>
      </fieldset>
      <label><input v-model="draft.ai" type="checkbox" />Enable AI tools</label>
      <p v-if="error" role="alert" class="FAIL">{{ error }}</p>
      <button class="primary" :disabled="busy">Save project</button>
    </form></ModalBox
  >
</template>
