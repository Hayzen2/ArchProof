<script setup lang="ts">
import type { Run, Check } from '../domain'
const { rows } = defineProps<{ rows: { run: Run; check: Check }[] }>()
const route = useRoute()
const selected = ref(String(route.query.run ?? '') + String(route.query.rule ?? ''))
const current = computed(
  () => rows.find((x) => x.run.id + x.check.rule === selected.value) ?? rows[0],
)
const page = ref(
  Math.max(
    1,
    Math.ceil((rows.findIndex((x) => x.run.id + x.check.rule === selected.value) + 1) / 8),
  ),
)
const reader = ref<HTMLElement>()
watch(
  () => rows.map((x) => x.run.id + x.check.rule).join(),
  () => {
    if (page.value > Math.ceil(rows.length / 8)) page.value = 1
  },
)
function select(key: string) {
  selected.value = key
  if (matchMedia('(max-width:960px)').matches) {
    nextTick(() => {
      reader.value?.focus()
      reader.value?.scrollIntoView()
    })
  }
}
</script>
<template>
  <div v-if="current" class="split">
    <section class="panel">
      <div class="bar">
        <h2>Check results</h2>
        <small>{{ rows.length }} checks</small>
      </div>
      <button
        v-for="{ run, check } in rows.slice((page - 1) * 8, page * 8)"
        :key="run.id + check.rule"
        class="line"
        :aria-pressed="current.run.id === run.id && current.check.rule === check.rule"
        @click="select(run.id + check.rule)"
      >
        <div class="w-full">
          <div class="between">
            <code>{{ check.rule }}</code
            ><StateMark :value="check.status" />
          </div>
          <b>{{ check.title }}</b
          ><small>{{ run.project.name }} · VR-{{ run.id }}</small>
        </div></button
      ><PageNav
        v-if="rows.length > 8"
        v-model="page"
        :total="rows.length"
        :size="8"
        @update:model-value="
          (n) => (selected = rows[(n - 1) * 8]!.run.id + rows[(n - 1) * 8]!.check.rule)
        "
      />
    </section>
    <div ref="reader" tabindex="-1">
      <LazyEvidenceView :key="current.run.id + current.check.rule" v-bind="current" />
    </div>
  </div>
  <p v-else class="panel pad">No matching check results.</p>
</template>
