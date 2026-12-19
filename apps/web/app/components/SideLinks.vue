<script setup lang="ts">
import {
  LayoutDashboard,
  FolderKanban,
  Activity,
  Files,
  BookOpenText,
  MessagesSquare,
  MousePointer2,
  Settings2,
} from 'lucide-vue-next'
defineProps<{ folded?: boolean }>()
const emit = defineEmits<{ select: [] }>()
const groups = {
  Workspace: [
    ['Overview', '/', LayoutDashboard],
    ['Projects', '/projects', FolderKanban],
    ['Verification runs', '/runs', Activity],
    ['Reports', '/reports', Files],
  ],
  Intelligence: [
    ['Knowledge base', '/knowledge', BookOpenText],
    ['AI review', '/review', MessagesSquare],
    ['FirstRun', '/firstrun', MousePointer2],
  ],
  Preferences: [['Settings', '/settings', Settings2]],
} as const
</script>
<template>
  <nav aria-label="Main">
    <div v-for="(items, name) in groups" :key="name">
      <small v-if="!folded">{{ name }}</small
      ><NuxtLink
        v-for="[label, path, icon] in items"
        :key="path"
        :aria-label="label"
        :title="folded ? label : undefined"
        :to="path"
        :class="{ selected: $route.path === path || $route.path.startsWith(path + '/') }"
        @click="emit('select')"
        ><component :is="icon" /><span v-if="!folded">{{ label }}</span></NuxtLink
      >
    </div>
  </nav>
</template>
