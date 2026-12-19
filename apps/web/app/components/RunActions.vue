<script setup lang="ts">
import { Ellipsis } from 'lucide-vue-next'
import type { Run } from '../domain'
import { active, place } from '../utils/display'
const props = defineProps<{ run: Run }>()
const w = useWorkspace()
const id = useId()
const trigger = ref<HTMLButtonElement>()
const menu = ref<HTMLElement>()
const items = () => Array.from(menu.value?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])
const close = () => menu.value?.hidePopover()
function toggled(e: Event) {
  if ((e as ToggleEvent).newState !== 'open' || !trigger.value || !menu.value) return
  place(trigger.value, menu.value)
  items()[0]?.focus()
  addEventListener('scroll', close, { once: true, capture: true })
  addEventListener('resize', close, { once: true })
}
function keys(e: KeyboardEvent) {
  const list = items()
  const i = list.indexOf(document.activeElement as HTMLElement)
  const go = (n: number) => {
    e.preventDefault()
    list[(n + list.length) % list.length]?.focus()
  }
  if (e.key === 'ArrowDown') go(i + 1)
  else if (e.key === 'ArrowUp') go(i - 1)
  else if (e.key === 'Home') go(0)
  else if (e.key === 'End') go(list.length - 1)
  else if (e.key === 'Tab') {
    e.preventDefault()
    close()
    trigger.value?.focus()
  }
}
function cancel() {
  close()
  w.update(props.run, true)
  w.notice = 'VR-' + props.run.id + ' cancelled'
}
async function rerun() {
  close()
  const { project, timeout, capture } = props.run
  await w.start({ project, timeout, capture, checks: project.checks })
}
</script>
<template>
  <button
    ref="trigger"
    type="button"
    class="quiet iconbtn"
    :popovertarget="id"
    aria-haspopup="menu"
    :aria-label="'Actions for VR-' + run.id"
  >
    <Ellipsis aria-hidden="true" />
  </button>
  <div
    :id="id"
    ref="menu"
    popover
    role="menu"
    class="menu"
    :aria-label="'VR-' + run.id"
    @toggle="toggled"
    @keydown="keys"
    @click.stop
  >
    <NuxtLink role="menuitem" tabindex="-1" :to="'/runs/' + run.id" @click="close"
      >Open run</NuxtLink
    >
    <NuxtLink
      v-if="run.done"
      role="menuitem"
      tabindex="-1"
      :to="'/reports?run=' + run.id"
      @click="close"
      >View findings</NuxtLink
    >
    <button v-if="active(run)" role="menuitem" tabindex="-1" type="button" @click="cancel">
      Cancel run
    </button>
    <button v-else role="menuitem" tabindex="-1" type="button" @click="rerun">Rerun</button>
  </div>
</template>
