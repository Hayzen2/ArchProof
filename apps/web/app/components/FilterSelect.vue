<script setup lang="ts">
defineProps<{ label: string; items: readonly string[] }>()
const model = defineModel<string>({ required: true })
</script>
<template>
  <select v-model="model" :aria-label="label">
    <option value="">All {{ label }}</option>
    <option v-for="i in items" :key="i">{{ i }}</option>
  </select>
</template>
