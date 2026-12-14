// @vitest-environment jsdom

import { createApp, nextTick } from 'vue'
import { latLng } from 'leaflet'
import { createMemoryHistory, createRouter } from 'vue-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { PlantedTree } from '@/models/planted_tree'
import HomeView from '../HomeView.vue'

const mocks = vi.hoisted(() => ({
  getLatestPlantings: vi.fn(),
  getPlantingImpact: vi.fn(),
}))

vi.mock('@/services/treePlantingService', () => ({
  TreePlantingService: class {
    getLatestPlantings = mocks.getLatestPlantings
    getPlantingImpact = mocks.getPlantingImpact
  },
}))

vi.mock('@/components/sponsor/SponsorMarquee.vue', () => ({
  default: { template: '<div></div>' },
}))

vi.mock('@/components/partner/PartnerMarquee.vue', () => ({
  default: { template: '<div></div>' },
}))

vi.mock('@/components/treeinfo/TreeInfoPreview.vue', () => ({
  default: { template: '<div data-tree-preview></div>' },
}))

const planting: PlantedTree = {
  id: 1,
  amount: 12,
  message: '',
  created_at: new Date('2026-01-01T12:00:00Z'),
  users: [{ id: 1, username: 'Mara Weber', email: '', password: '' }],
  treeInfo: { id: 1, name: 'Apfel', picture: [], klimaeignung: '' },
  location: { id: 1, name: 'Seepark', geoLocation: '', latLang: latLng(47.7, 8.9) },
}

describe('HomeView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getLatestPlantings.mockResolvedValue([planting])
    mocks.getPlantingImpact.mockResolvedValue({ totalTrees: 12, totalPlantings: 1 })
  })

  it('shows accurate impact, abbreviated names, and a map link before tree preview', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', name: 'home', component: HomeView },
        { path: '/trees', name: 'trees', component: HomeView },
        { path: '/plantings', name: 'plantings', component: HomeView },
        { path: '/map', name: 'map', component: HomeView },
      ],
    })
    await router.push('/')
    await router.isReady()

    const root = document.createElement('div')
    const app = createApp(HomeView)
    app.use(router)
    app.mount(root)
    await Promise.resolve()
    await Promise.resolve()
    await nextTick()

    const impact = root.querySelector('[aria-labelledby="planting-impact-heading"]')
    const preview = root.querySelector('[data-tree-preview]')

    expect(impact?.textContent).toContain('12')
    expect(root.textContent).toContain('Mara W.')
    expect(root.textContent).not.toContain('Mara Weber')
    expect(
      [...root.querySelectorAll('[title]')]
        .map((element) => element.getAttribute('title'))
        .join(' '),
    ).not.toContain('Mara Weber')
    expect(root.textContent).not.toContain('47.7')
    expect(root.querySelector('a[href="/map"]')).not.toBeNull()
    expect(
      Boolean(
        impact &&
          preview &&
          (impact.compareDocumentPosition(preview) & Node.DOCUMENT_POSITION_FOLLOWING),
      ),
    ).toBe(true)

    app.unmount()
  })
})
