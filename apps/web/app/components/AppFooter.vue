<script setup lang="ts">
// Build-time values: server and client render identical text, so nothing swaps after hydration.
const { buildYear, dataMode } = useRuntimeConfig().public
const source = dataMode === 'mock' ? 'Simulated snapshots' : 'Live data'
</script>
<template>
  <footer class="appfoot">
    <span>© {{ buildYear }} ArchProof</span>
    <span class="facts">{{ source }}<span aria-hidden="true">·</span>Read-only</span>
  </footer>
</template>
