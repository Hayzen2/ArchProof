<script setup lang="ts">
import {
  CheckCircle,
  CircleX,
  AlertTriangle,
  CircleHelp,
  LoaderCircle,
  Clock,
  Ban,
  SkipForward,
  CircleCheckBig,
  CircleDashed,
} from 'lucide-vue-next'
const props = defineProps<{ value: string }>()
const icons = {
  PASS: CheckCircle,
  FAIL: CircleX,
  WARNING: AlertTriangle,
  SKIPPED: SkipForward,
  INCONCLUSIVE: CircleHelp,
  Running: LoaderCircle,
  Queued: Clock,
  Cancelled: Ban,
  Completed: CircleCheckBig,
  Failed: AlertTriangle,
}
const icon = computed(() => icons[props.value as keyof typeof icons] ?? CircleDashed)
</script>
<template>
  <span class="mark" :class="value"><component :is="icon" aria-hidden="true" />{{ value }}</span>
</template>
