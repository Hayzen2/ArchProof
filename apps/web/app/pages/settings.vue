<script setup lang="ts">
import { defaults } from '../stores/workspace'
const { theme, folded } = inject<{ theme: Ref<string>; folded: Ref<boolean> }>('appearance')!
const w = useWorkspace()
const draft = ref({ ...w.settings }),
  error = ref('')
function save() {
  if (
    ![draft.value.days, draft.value.limit, draft.value.timeout].every(
      (n) => Number.isInteger(n) && n > 0,
    ) ||
    draft.value.days > 365 ||
    draft.value.limit > 100 ||
    draft.value.timeout < 3 ||
    draft.value.timeout > 900
  ) {
    error.value = 'Use whole numbers within the displayed ranges.'
    return
  }
  error.value = ''
  w.settings = { ...draft.value }
  w.notice = 'Settings saved'
}
function reset() {
  draft.value = defaults()
  theme.value = 'System'
  folded.value = false
  save()
}
</script>
<template>
  <form class="stack max-w-5xl" novalidate @submit.prevent="save">
    <PageHead title="Settings"
      ><button type="button" @click="reset">Reset defaults</button
      ><button class="primary">Save settings</button></PageHead
    >
    <div class="panel">
      <section>
        <h2>Appearance</h2>
        <small>Applies immediately</small>
        <div class="pair">
          <label
            >Theme<select v-model="theme">
              <option>System</option>
              <option>Light</option>
              <option>Dark</option>
            </select></label
          ><label><input v-model="folded" type="checkbox" />Collapse desktop sidebar</label>
        </div>
      </section>
      <section>
        <h2>General and verification</h2>
        <div class="pair">
          <label
            >Runs per page<select v-model.number="draft.pageSize">
              <option>5</option>
              <option>10</option>
              <option>20</option>
            </select></label
          ><label
            >Timeout in seconds (3–900)<input v-model.number="draft.timeout" type="number" /></label
          ><label
            ><input v-model="draft.capture" type="checkbox" />Capture browser screenshots</label
          >
        </div>
      </section>
      <section>
        <h2>AI providers</h2>
        <small>Simulated configuration. No credentials required.</small>
        <div class="pair">
          <label><input v-model="draft.ai" type="checkbox" />Enable AI</label
          ><label
            >LLM provider<select v-model="draft.provider">
              <option>Ollama</option>
              <option>Unavailable</option>
            </select></label
          ><label
            >Model<select v-model="draft.model">
              <option>qwen3:8b</option>
              <option>qwen3:4b</option>
            </select></label
          ><label
            >Embedding provider<select v-model="draft.embedding">
              <option>nomic-embed-text</option>
              <option>bge-m3</option>
              <option>Unavailable</option>
            </select></label
          >
        </div>
      </section>
      <section>
        <h2>Evidence</h2>
        <div class="pair">
          <label>Retention in days (1–365)<input v-model.number="draft.days" type="number" /></label
          ><label>Limit in MB (1–100)<input v-model.number="draft.limit" type="number" /></label>
        </div>
      </section>
    </div>
    <p v-if="error" class="FAIL" role="alert">{{ error }}</p>
    <button type="button" class="justify-self-start" @click="reloadNuxtApp({ force: true })">
      Reset mock workspace
    </button>
  </form>
</template>
<style scoped>
section {
  padding: 20px;
  border-bottom: 1px solid var(--line);
}
.pair {
  margin-top: 16px;
}
@media (width > 640px) {
  .pair label:has(input[type='checkbox']) {
    align-self: end;
    min-height: var(--control);
  }
}
</style>
