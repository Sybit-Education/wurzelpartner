// @vitest-environment jsdom
import { createApp } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { describe, expect, it } from 'vitest'
import DonateTreeView from '../DonateTreeView.vue'

async function mountAt(path: string) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', component: DonateTreeView }],
  })
  await router.push(path)
  await router.isReady()
  const root = document.createElement('div')
  const app = createApp(DonateTreeView)
  app.use(router)
  app.mount(root)
  return { app, root }
}

describe('DonateTreeView', () => {
  it('defaults to Pappel when no tree is requested', async () => {
    const { app, root } = await mountAt('/')
    expect(root.querySelector<HTMLSelectElement>('#tree')?.value).toBe('30')
    app.unmount()
  })

  it('honors a requested tree and limits the requested quantity', async () => {
    const { app, root } = await mountAt('/?tree=Birke&quantity=20000')
    expect(root.querySelector<HTMLSelectElement>('#tree')?.value).toBe('25')
    expect(root.querySelector<HTMLInputElement>('#quantity')?.value).toBe('10000')
    app.unmount()
  })
})
