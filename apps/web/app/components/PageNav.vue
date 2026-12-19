<script setup lang="ts">
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
defineProps<{ total: number; size: number }>()
const page = defineModel<number>({ required: true })
</script>
<template>
  <div class="bar">
    <small
      >{{ total }} results · Page {{ page }} of {{ Math.max(1, Math.ceil(total / size)) }}</small
    >
    <div class="row">
      <button aria-label="Previous page" :disabled="page <= 1" @click="page--">
        <ChevronLeft /></button
      ><button aria-label="Next page" :disabled="page * size >= total" @click="page++">
        <ChevronRight />
      </button>
    </div>
  </div>
</template>
