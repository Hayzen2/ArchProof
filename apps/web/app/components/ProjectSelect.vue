<script setup lang="ts">
const w = useWorkspace()
const model = defineModel<number>({ required: true })
</script>
<template>
  <label
    >Project<select v-model="model" required>
      <option v-for="p in w.data.projects" :key="p.id" :value="p.id">{{ p.name }}</option></select
    ><NuxtLink v-if="!w.data.projects.length" to="/projects">Register a project</NuxtLink></label
  >
</template>
