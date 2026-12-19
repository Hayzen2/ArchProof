<script setup lang="ts">
import { FileText, RotateCw } from 'lucide-vue-next'
import type { DocumentRecord } from '../domain'
const w = useWorkspace(),
  route = useRoute()
const id = ref(Number(route.query.project) || w.data.projects[0]?.id || 0)
const search = ref(''),
  selected = ref(String(route.query.file ?? '')),
  error = ref(''),
  loading = ref(false),
  progress = ref(0)
const disabled = computed(() => unavailable(id.value, true))
const list = computed(() =>
  (w.data.documents[id.value] ?? []).filter((d) =>
    matches(d.title + d.file + d.body, search.value),
  ),
)
const doc = computed(() => list.value.find((d) => d.file === selected.value) ?? list.value[0])
let controller: AbortController | undefined
function reset() {
  controller?.abort()
  error.value = ''
  loading.value = false
  progress.value = 0
}
onScopeDispose(reset)
watch(id, () => {
  reset()
  search.value = ''
  selected.value = ''
})
async function index() {
  const p = w.project(id.value)
  if (!p) return
  reset()
  controller = new AbortController()
  const { signal } = controller
  loading.value = true
  w.notice = ''
  try {
    const docs = await w.index(p, signal)
    for (let i = 0; i < docs.length; i++) {
      await new Promise((resolve) => setTimeout(resolve, 300))
      signal.throwIfAborted()
      progress.value++
    }
    w.data.documents[p.id] = docs
    w.notice = 'Document index updated'
  } catch (e) {
    if (!signal.aborted) error.value = (e as Error).message
  } finally {
    if (!signal.aborted) loading.value = false
  }
}
function jump(d: DocumentRecord) {
  selected.value = d.file
  nextTick(() => document.getElementById('source')?.focus())
}
</script>
<template>
  <div class="stack">
    <PageHead title="Knowledge base" :subtitle="'Embedding provider · ' + w.settings.embedding"
      ><button :disabled="!!disabled || loading" @click="index">
        <RotateCw />Reindex
      </button></PageHead
    >
    <div class="row">
      <ProjectSelect v-model="id" /><label
        >Search documents<input v-model="search" type="search"
      /></label>
    </div>
    <p v-if="disabled" role="status">{{ disabled }}</p>
    <p v-if="error" class="FAIL" role="alert">{{ error }}</p>
    <div class="split">
      <section class="panel">
        <div class="bar" role="status">
          {{ loading ? 'Indexing · ' + progress + ' of 4' : list.length + ' indexed documents' }}
        </div>
        <button
          v-for="d in list"
          :key="d.file"
          class="line"
          :aria-pressed="doc === d"
          @click="jump(d)"
        >
          <FileText />{{ d.title }}
        </button>
        <p v-if="!list.length && !loading" class="pad">
          {{
            search
              ? 'No matching documents.'
              : 'No indexed documents. Use Reindex to load examples.'
          }}
        </p>
      </section>
      <article v-if="doc" id="source" tabindex="-1" class="panel pad stack max-w-3xl">
        <code>{{ doc.file }}</code>
        <h2>{{ doc.title }}</h2>
        <h3>Decision</h3>
        <p>{{ doc.body }}</p>
        <pre>{{ doc.example }}</pre>
        <details open>
          <summary>Retrieved chunks</summary>
          <button class="line" @click="jump(doc)">{{ doc.file }} · Decision</button>
          <p>{{ doc.body.split('.')[0] }}.</p>
        </details>
      </article>
      <div v-else-if="loading" class="panel pad skeleton" aria-label="Loading document" />
    </div>
  </div>
</template>
<style scoped>
.skeleton {
  height: 320px;
  background: var(--soft);
}
</style>
