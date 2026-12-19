<script setup lang="ts">
import { ArrowRight, ArrowLeft, Box } from 'lucide-vue-next'
import type { Run, Check } from '../domain'
const { check, run } = defineProps<{ check: Check; run: Run }>()
const node = ref('Billing')
const viewport = ref('375')
const compare = ref(50)
const passed = computed(() => check.status === 'PASS')
const info = computed<Record<string, string>>(() => ({
  Orders: 'OrderService calls BillingPort.issue().',
  Billing: passed.value
    ? 'InvoiceService consumes order data.'
    : 'InvoiceService imports OrderService at line 42.',
  Dependency: passed.value
    ? 'One-way dependency via BillingPort.'
    : 'Orders calls Billing. Billing imports Orders, creating a cycle.',
}))
</script>
<template>
  <article class="panel pad stack reveal">
    <div>
      <div class="between">
        <span class="row"
          ><component :is="symbols[check.guardian]" />{{ check.guardian }} Guardian</span
        ><StateMark :value="check.status" />
      </div>
      <h2 class="mt-4">{{ check.title }}</h2>
      <p>
        <code>{{ check.rule }}</code> · {{ check.severity }} severity ·
        <NuxtLink :to="'/runs/' + run.id">VR-{{ run.id }}</NuxtLink>
      </p>
    </div>
    <div class="grid gap-3">
      <div>
        <h3>Expected</h3>
        <p>{{ check.expected }}</p>
      </div>
      <div>
        <h3>Observed</h3>
        <p>{{ check.actual }}</p>
      </div>
    </div>
    <div v-if="check.status === 'SKIPPED' || check.status === 'INCONCLUSIVE'">
      <h3>Evidence unavailable</h3>
      <p>There is no confirmed defect for this check.</p>
    </div>
    <div v-else-if="check.rule === 'ARCH-21'">
      <h3>Module dependencies</h3>
      <div class="graph">
        <button
          v-for="name in ['Orders', 'Dependency', 'Billing']"
          :key="name"
          :aria-label="name"
          :aria-pressed="node === name"
          @click="node = name"
        >
          <template v-if="name === 'Dependency'"
            ><small>BillingPort</small><ArrowRight /><template v-if="!passed"
              ><ArrowLeft class="FAIL" /><small class="FAIL">Direct import</small></template
            ></template
          ><template v-else><Box />{{ name }}</template>
        </button>
      </div>
      <p>{{ info[node] }}</p>
    </div>
    <pre v-else-if="check.guardian === 'Architecture'">
OrderController.submit()
  orderService.create(request)</pre>
    <div v-else-if="check.guardian === 'Security'" class="scroll">
      <h3>Permission matrix</h3>
      <table>
        <thead>
          <tr>
            <th>Role</th>
            <th>Operation</th>
            <th>Expected</th>
            <th>Observed</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>Anonymous</th>
            <td>Read invoice</td>
            <td>Deny</td>
            <td>401 denied</td>
          </tr>
          <tr>
            <th>Viewer</th>
            <td>Refund</td>
            <td>Deny</td>
            <td>
              {{
                run.results.find((c) => c.rule === 'SEC-12')?.status === 'FAIL'
                  ? '201 allowed'
                  : '403 denied'
              }}
            </td>
          </tr>
          <tr>
            <th>Finance</th>
            <td>Refund</td>
            <td>Allow</td>
            <td>201 allowed</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-else-if="check.guardian === 'Flow'">
      <h3>Execution sequence</h3>
      <details
        v-for="(item, i) in [
          'POST /orders   HTTP 201   { id: 721 }',
          'orders.id = 721   COMMITTED',
          passed ? 'OrderCreated   840 ms' : 'OrderCreated   2400 ms',
        ]"
        :key="item"
      >
        <summary>{{ ['HTTP exchange', 'Database observation', 'Event delivery'][i] }}</summary>
        <pre>{{ item }}</pre>
      </details>
    </div>
    <div v-else-if="!run.capture">Screenshots disabled in this snapshot.</div>
    <div v-else class="grid gap-3">
      <label
        >Viewport<select v-model="viewport">
          <option>375</option>
          <option>1280</option>
        </select></label
      >
      <p>Chromium · No console errors · Accessible name verified</p>
      <div class="capture">
        <img
          :src="'/checkout-' + viewport + '.png'"
          alt="Baseline checkout"
          :width="viewport"
          :height="viewport === '375' ? 640 : 720"
        /><img
          :src="
            '/checkout-' + viewport + (!passed && viewport === '375' ? '-current' : '') + '.png'
          "
          alt="Current checkout"
          :width="viewport"
          :height="viewport === '375' ? 640 : 720"
          :style="{ clipPath: 'inset(0 0 0 ' + compare + '%)' }"
        /><span :style="{ left: compare + '%' }" />
      </div>
      <label>Baseline / Current<input v-model="compare" type="range" /></label>
    </div>
    <div>
      <h3>Source</h3>
      <code>{{ check.source }}</code>
      <details>
        <summary>Configuration snapshot</summary>
        <pre>{{ JSON.stringify(run.project, null, 2) }}</pre>
      </details>
    </div>
    <NuxtLink :to="'/review?run=' + run.id + '&rule=' + check.rule"
      >Investigate in AI review</NuxtLink
    >
  </article>
</template>
<style scoped>
.graph {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  background: var(--bg);
  padding: 24px 4px;
  margin: 12px 0;
}
.graph button {
  font-size: 12px;
  flex-direction: column;
  padding: 6px;
}
.graph button:nth-child(2) {
  background: transparent;
  border-color: transparent;
}
.graph button:nth-child(2) svg {
  width: 56px;
  transform: scaleX(2);
}
@media (max-width: 420px) {
  .graph {
    flex-direction: column;
  }
  .graph button:nth-child(2) svg {
    transform: rotate(90deg);
  }
}
.capture {
  position: relative;
  max-height: 420px;
  overflow: auto;
}
.capture:has(img[width='375']) {
  width: min(100%, 375px);
  margin-inline: auto;
}
.capture img {
  width: 100%;
  height: auto;
}
.capture img + img,
.capture span {
  position: absolute;
  inset: 0;
}
.capture span {
  border-left: 2px solid var(--blue);
}
</style>
