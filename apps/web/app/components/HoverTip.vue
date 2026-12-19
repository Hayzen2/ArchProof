<script setup lang="ts">
/**
 * Accessible tooltip. Opens on hover and keyboard focus, stays open while the pointer
 * is over the bubble, and closes on Escape (WCAG 1.4.13). The bubble is always in the
 * DOM so it can describe the trigger.
 */
const props = withDefaults(
  defineProps<{ text?: string; on?: 'both' | 'hover' | 'focus'; describe?: boolean }>(),
  { text: '', on: 'both', describe: true },
)
const id = useId()
const open = ref(false)
const hover = (v: boolean) => props.on !== 'focus' && (open.value = v)
const focus = (v: boolean) => props.on !== 'hover' && (open.value = v)
function escape(e: KeyboardEvent) {
  if (e.key === 'Escape') open.value = false
}
watch(open, (v) =>
  v ? addEventListener('keydown', escape) : removeEventListener('keydown', escape),
)
onBeforeUnmount(() => removeEventListener('keydown', escape))
</script>
<template>
  <span
    class="tipwrap"
    @mouseenter="hover(true)"
    @mouseleave="hover(false)"
    @focusin="focus(true)"
    @focusout="focus(false)"
  >
    <slot :describedby="describe ? id : undefined" />
    <span :id="id" role="tooltip" class="tip" :class="{ open }" :aria-hidden="!describe"
      ><slot name="tip">{{ text }}</slot></span
    >
  </span>
</template>
