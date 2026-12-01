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
      { path: '/', name: 'home', component: EmptyView },
      { path: '/map', name: 'map', component: EmptyView },
      { path: '/login', name: 'login', component: EmptyView },
      { path: '/signup', name: 'signup', component: EmptyView },
      { path: '/trees', name: 'trees', component: EmptyView },
      { path: '/pflanzorte', name: 'planting-places', component: EmptyView },
      { path: '/spendenvonbaume', name: 'donate-tree', component: EmptyView },
      { path: '/donation', name: 'donate-money', component: EmptyView },
      { path: '/about', name: 'about', component: EmptyView },
      { path: '/treecare', name: 'treecare', component: EmptyView },
      { path: '/privacy', name: 'privacy', component: EmptyView },
      { path: '/accesibility', name: 'acessibility', component: EmptyView },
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

describe('app shell width', () => {
  it('uses the same shell for the header, regular content and footer', async () => {
    const { app, root } = await mountAt('/')
    const main = root.querySelector('main')
    const header = root.querySelector('header .page-shell')
    const footer = root.querySelector('footer .page-shell')

    expect([header, main, footer].every((shell) => shell?.classList.contains('page-shell'))).toBe(
      true,
    )
    expect(root.querySelector('.page-content-shell')).toBeNull()
    expect(main?.classList.contains('page-shell--full')).toBe(false)
    app.unmount()
  })

  it('uses the same shell for the map as every other view', async () => {
    const { app, root } = await mountAt('/map')
    const main = root.querySelector('main')
    const header = root.querySelector('header .page-shell')
    const footer = root.querySelector('footer .page-shell')

    expect([header, main, footer].every((shell) => shell?.classList.contains('page-shell'))).toBe(
      true,
    )
    expect(main?.classList.contains('page-shell--full')).toBe(false)
    app.unmount()
  })
})
