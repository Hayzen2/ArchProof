export function useSimulation() {
  const step = ref(0),
    running = ref(false),
    cancelled = ref(false)
  let timer: ReturnType<typeof setInterval>
  function stop() {
    clearInterval(timer)
    running.value = false
    cancelled.value = true
  }
  function begin(count: number, finish: () => void) {
    stop()
    cancelled.value = false
    running.value = true
    step.value = 0
    timer = setInterval(() => {
      step.value++
      if (step.value >= count) {
        clearInterval(timer)
        running.value = false
        finish()
      }
    }, 850)
  }
  onScopeDispose(stop)
  return { step, running, cancelled, begin, stop }
}
export function unavailable(id: number, embedding = false) {
  const w = useWorkspace()
  if (!w.settings.ai || !w.project(id)?.ai)
    return 'AI disabled. Enable it in project details and Settings.'
  if ((embedding ? w.settings.embedding : w.settings.provider) === 'Unavailable')
    return (
      (embedding ? 'Embedding' : 'Model') +
      ' provider unavailable. Choose another provider in Settings.'
    )
  return ''
}
