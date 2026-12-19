import { active } from '../utils/display'
import { defineStore } from 'pinia'
import { mock } from '../services/mock'
import { httpAdapter } from '../services/http'
import type { Project, Run, Settings, Investigation } from '../domain'
import type { RunRequest } from '../services/contract'
export const defaults = (): Settings => ({
  ai: true,
  provider: 'Ollama',
  embedding: 'nomic-embed-text',
  model: 'qwen3:8b',
  days: 30,
  limit: 10,
  timeout: 180,
  capture: true,
  pageSize: 10,
})
export const useWorkspace = defineStore('workspace', () => {
  const api = useRuntimeConfig().public.dataMode === 'mock' ? mock : httpAdapter()
  const data = ref(api.load())
  const settings = useCookie<Settings>('ap-options', { default: defaults, maxAge: 31536000 })
  const history = ref<Investigation[]>([])
  const startedHere = new Set<number>()
  const notice = ref('')
  const rows = computed(() =>
    data.value.runs.flatMap((run) =>
      run.results.slice(0, run.done).map((check) => ({ run, check })),
    ),
  )
  const project = (id: number) => data.value.projects.find((p) => p.id === id)
  async function save(p: Project) {
    const saved = await api.save(p)
    data.value.projects = [saved, ...data.value.projects.filter((x) => x.id !== p.id)]
    notice.value = 'Project saved'
  }
  async function remove(id: number) {
    await api.remove(id)
    data.value.projects = data.value.projects.filter((p) => p.id !== id)
    Reflect.deleteProperty(data.value.documents, id)
    notice.value = 'Project removed. Run snapshots retained.'
  }
  async function start(request: Omit<RunRequest, 'id'>) {
    const r = await api.start({ ...request, id: (data.value.runs[0]?.id ?? 0) + 1 })
    data.value.runs.unshift(r)
    startedHere.add(r.id)
    await navigateTo('/runs/' + r.id)
  }
  function update(run: Run, cancel = false) {
    const i = data.value.runs.indexOf(run)
    if (i >= 0) data.value.runs[i] = cancel ? api.cancel(run) : api.advance(run)
  }
  function follow(run: Run) {
    startedHere.add(run.id)
  }
  function tick() {
    for (const run of data.value.runs) if (active(run) && startedHere.has(run.id)) update(run)
  }
  return {
    data,
    settings,
    history,
    notice,
    rows,
    project,
    save,
    remove,
    start,
    update,
    tick,
    follow,
    index: api.index,
    investigate: api.investigate,
    explore: api.explore,
    report: api.report,
  }
})
