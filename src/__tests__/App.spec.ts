// @vitest-environment jsdom
import { createApp, defineComponent, nextTick } from 'vue'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { describe, expect, it } from 'vitest'
import App from '../App.vue'

const EmptyView = defineComponent({ template: '<div />' })

async function mountAt(path: string) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: EmptyView, meta: { hideLayout: true } },
      { path: '/map', name: 'map', component: EmptyView, meta: { hideLayout: true } },
    ],
  })
  await router.push(path)
  await router.isReady()

  const root = document.createElement('div')
  const app = createApp(App)
  app.use(createPinia())
  app.use(router)
  app.mount(root)
  await nextTick()

  return { app, root }
}

describe('app content width', () => {
  it('uses the shared content width for regular views', async () => {
    const { app, root } = await mountAt('/')
    const main = root.querySelector('main')

    expect(main?.classList.contains('page-content-shell')).toBe(true)
    expect(main?.classList.contains('page-content-shell--full')).toBe(false)
    app.unmount()
  })

  it('allows the map view to use the full available width', async () => {
    const { app, root } = await mountAt('/map')
    const main = root.querySelector('main')

    expect(main?.classList.contains('page-content-shell')).toBe(true)
    expect(main?.classList.contains('page-content-shell--full')).toBe(true)
    app.unmount()
  })
})
