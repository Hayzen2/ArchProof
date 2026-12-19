<script setup lang="ts">
import { PanelLeft, Menu, SunMoon, ChevronRight, Database, Check } from 'lucide-vue-next'
const w = useWorkspace()
const { theme, folded } = usePreferences()
provide('appearance', { theme, folded })
const route = useRoute()
const titles: Record<string, string> = {
  projects: 'Projects',
  runs: 'Verification runs',
  reports: 'Reports',
  knowledge: 'Knowledge base',
  review: 'AI review',
  firstrun: 'FirstRun',
  settings: 'Settings',
}
const section = computed(() => route.path.split('/')[1] ?? '')
const title = computed(() => titles[section.value] ?? 'Overview')
useHead(() => ({
  htmlAttrs: { lang: 'en', 'data-theme': theme.value },
  title: title.value + ' · ArchProof',
}))
const drawer = ref<{ open: () => void; close: () => void }>()
let timer: ReturnType<typeof setInterval>, toast: ReturnType<typeof setTimeout>
onMounted(() => {
  timer = setInterval(w.tick, 3000)
})
watch(
  () => w.notice,
  () => {
    clearTimeout(toast)
    toast = setTimeout(() => (w.notice = ''), 3500)
  },
)
onUnmounted(() => {
  clearInterval(timer)
  clearTimeout(toast)
})
</script>
<template>
  <div class="shell" :class="{ folded }">
    <a href="#content" class="skip">Skip to content</a>
    <aside>
      <div class="brand">
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path fill="currentColor" d="M2 27 13 4h6l11 23h-7L16 11 9 27z" />
          <path fill="currentColor" d="m12 27 4-9 4 9z" /></svg
        ><span v-if="!folded">ArchProof</span>
      </div>
      <SideLinks :folded="folded" />
      <div class="demo" title="Simulated workspace">
        <Database /><span v-if="!folded">Simulated workspace</span>
      </div>
    </aside>
    <ModalBox ref="drawer" title="ArchProof" drawer
      ><SideLinks @select="drawer?.close()"
    /></ModalBox>
    <div class="body">
      <header>
        <button
          class="quiet desktop"
          aria-label="Toggle sidebar"
          :aria-expanded="!folded"
          @click="folded = !folded"
        >
          <PanelLeft /></button
        ><button class="quiet mobile" aria-label="Open navigation" @click="drawer?.open()">
          <Menu />
        </button>
        <NuxtLink :to="'/' + section">{{ title }}</NuxtLink
        ><template v-if="route.params.id"><ChevronRight />{{ route.params.id }}</template>
        <button class="quiet ml-auto" aria-label="Appearance" popovertarget="appearance">
          <SunMoon />
        </button>
        <div id="appearance" popover>
          <button
            v-for="mode in ['Light', 'Dark', 'System']"
            :key="mode"
            class="quiet"
            :aria-pressed="theme === mode"
            popovertarget="appearance"
            popovertargetaction="hide"
            @click="theme = mode"
          >
            {{ mode }}<Check v-if="theme === mode" />
          </button>
        </div>
      </header>
      <main id="content" tabindex="-1"><slot /></main>
      <AppFooter />
    </div>
    <Transition
      ><div v-if="w.notice" role="status" class="toast">{{ w.notice }}</div></Transition
    >
  </div>
</template>
