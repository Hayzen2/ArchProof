import { chromium } from '@playwright/test'
const browser = await chromium.launch()
const page = await browser.newPage()
for (const name of [
  'step-0',
  'step-1',
  'step-1-blocked',
  'step-2',
  'step-3',
  'checkout-375',
  'checkout-375-current',
  'checkout-1280',
]) {
  const checkout = name.startsWith('checkout'),
    mobile = name.includes('375')
  await page.setViewportSize({
    width: mobile ? 375 : checkout ? 1280 : 920,
    height: mobile ? 640 : checkout ? 720 : 540,
  })
  const body = checkout
    ? '<h1>Checkout</h1><section>Delivery address<p>14 Alder Street, Portland</p></section><section>Order summary<p>Studio headphones &nbsp; $149</p><p>Standard delivery &nbsp; $5</p></section><button>Place order</button><footer>Total &nbsp; $154</footer>'
    : name === 'step-0'
      ? '<h1>Projects</h1><p>No projects yet</p><button>New project</button>'
      : name === 'step-3'
        ? '<h1>Projects</h1><section>Atlas<p>Created just now</p></section>'
        : name.endsWith('blocked')
          ? '<h1>Permission denied</h1><p>Only owners can create projects.</p>'
          : '<h1>Create project</h1><section>Project name<p><input value="' +
            (name === 'step-2' ? 'Atlas' : '') +
            '"></p><button ' +
            (name === 'step-1' ? 'disabled' : '') +
            '>Create</button></section>'
  await page.setContent(
    '<style>body{margin:0;background:#f3f3ef;font:18px Segoe UI;color:#282d32}header{background:#333b43;color:white;padding:18px 6%;font-weight:bold}main{margin:32px auto;width:88%;max-width:620px}section,footer{background:white;padding:22px;margin:12px 0}h1{font-size:30px}button,input{font:inherit;padding:10px 20px;border:1px solid #bbb;border-radius:5px}button{background:#86451d;color:white}button:disabled{opacity:.45}footer{position:fixed;bottom:0;left:0;width:100%;margin:0;height:' +
      (name.endsWith('current') ? '120px' : '28px') +
      '}</style><header>Atlas &nbsp; / &nbsp; ' +
      (checkout ? 'Store' : 'Workspace') +
      '</header><main>' +
      body +
      '</main>',
  )
  await page.screenshot({ path: 'public/' + name + '.png' })
}
await browser.close()
