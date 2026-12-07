// @vitest-environment jsdom
import { createApp, nextTick } from 'vue'
import { createPinia } from 'pinia'
import { describe, expect, it } from 'vitest'
import router from '@/router'
import TopNavigation from '../TopNavigation.vue'
import FooterBar from '../FooterBar.vue'

async function mount(component: typeof TopNavigation | typeof FooterBar) {
  const root = document.createElement('div')
  const app = createApp(component)
  app.use(createPinia())
  app.use(router)
  app.mount(root)
  await router.isReady()
  await nextTick()
  return { app, root }
}

describe('site navigation', () => {
  it('keeps visitor tasks and authentication in the main navigation', async () => {
    const { app, root } = await mount(TopNavigation)
    const hrefs = Array.from(root.querySelectorAll('a'), (link) => link.getAttribute('href'))

    expect(hrefs).toEqual(expect.arrayContaining(['/trees', '/pflanzorte', '/map', '/donation']))
    expect(hrefs).toEqual(expect.arrayContaining(['/login', '/signup']))
    for (const href of ['/about', '/privacy', '/treecare', '/accesibility']) {
      expect(hrefs).not.toContain(href)
    }
    for (const href of hrefs) {
      expect(router.resolve(href ?? '').matched.length).toBeGreaterThan(0)
    }
    app.unmount()
  })

  it('groups information and legal links in the footer and links to real routes', async () => {
    const { app, root } = await mount(FooterBar)
    const information = root.querySelector('nav[aria-label="Informationen"]')
    const legal = root.querySelector('nav[aria-label="Rechtliches"]')

    expect(
      Array.from(information?.querySelectorAll('a') ?? [], (link) => link.getAttribute('href')),
    ).toEqual(expect.arrayContaining(['/about', '/treecare']))
    expect(
      Array.from(legal?.querySelectorAll('a') ?? [], (link) => link.getAttribute('href')),
    ).toEqual(expect.arrayContaining(['/privacy', '/accesibility']))
    for (const link of root.querySelectorAll('a')) {
      expect(router.resolve(link.getAttribute('href') ?? '').matched.length).toBeGreaterThan(0)
    }
    app.unmount()
  })

  it('opens the mobile menu and closes it after navigating', async () => {
    const { app, root } = await mount(TopNavigation)
    const button = root.querySelector<HTMLButtonElement>('button[aria-controls="navbar-default"]')
    expect(button?.getAttribute('aria-expanded')).toBe('false')
    button?.click()
    await nextTick()
    expect(button?.getAttribute('aria-expanded')).toBe('true')
    await router.push('/trees')
    await nextTick()
    expect(button?.getAttribute('aria-expanded')).toBe('false')
    app.unmount()
  })
})
