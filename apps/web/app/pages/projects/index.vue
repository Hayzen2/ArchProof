<script setup lang="ts">
import { Folder, ChevronRight } from 'lucide-vue-next'
const w = useWorkspace(),
  q = ref(''),
  sort = ref('Name'),
  only = ref(false)
const list = computed(() =>
  w.data.projects
    .filter((p) => matches(p.name + ' ' + p.root, q.value) && (!only.value || p.ai))
    .sort((a, b) => (sort.value === 'Name' ? a.name.localeCompare(b.name) : b.id - a.id)),
)
</script>
<template>
  <div class="stack">
    <PageHead title="Projects"><ProjectEditor /></PageHead>
    <div class="row">
      <input
        v-model="q"
        type="search"
        aria-label="Search projects"
        placeholder="Search name or path"
      /><select v-model="sort" aria-label="Sort projects">
        <option>Name</option>
        <option>Newest</option></select
      ><label><input v-model="only" type="checkbox" />AI enabled</label>
    </div>
    <section class="panel">
      <div class="bar">
        <h2>Local codebases</h2>
        {{ list.length }} projects
      </div>
      <NuxtLink v-for="p in list" :key="p.id" :to="'/projects/' + p.id" class="line"
        ><Folder />
        <div>
          <b>{{ p.name }}</b
          ><small
            ><code>{{ p.root }}</code></small
          >
        </div>
        <ChevronRight class="ml-auto"
      /></NuxtLink>
      <p v-if="!list.length" class="pad">No matching projects.</p>
    </section>
  </div>
</template>
