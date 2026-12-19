<script setup lang="ts">
import { X } from 'lucide-vue-next'
defineProps<{ title: string; drawer?: boolean }>()
const dialog = ref<HTMLDialogElement>()
function open() {
  dialog.value?.showModal()
}
function close() {
  dialog.value?.close()
}
function containFocus(event: KeyboardEvent) {
  const items = Array.from(
    dialog.value?.querySelectorAll<HTMLElement>(
      'a[href], button:enabled, input:enabled, select:enabled, textarea:enabled, summary',
    ) ?? [],
  ).filter((item) => item.getClientRects().length)
  const first = items.at(0),
    last = items.at(-1)
  if (document.activeElement === (event.shiftKey ? first : last)) {
    event.preventDefault()
    ;(event.shiftKey ? last : first)?.focus()
  }
}
defineExpose({ open, close })
</script>
<template>
  <dialog
    ref="dialog"
    :aria-label="title"
    :class="{ drawer }"
    @keydown.tab="containFocus"
    @click.self="close"
  >
    <div class="stack pad">
      <div class="between">
        <h2>{{ title }}</h2>
        <button aria-label="Close" class="quiet" @click="close"><X aria-hidden="true" /></button>
      </div>
      <slot />
    </div>
  </dialog>
</template>
