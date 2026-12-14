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

const plantingWithTreeArray: PlantedTree = {
  ...planting,
  id: 2,
  treeInfo: [{ id: 2, name: 'Apfel', picture: [], klimaeignung: '' }] as unknown as PlantedTree['treeInfo'],
}

function createDeferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

async function mountHomeView() {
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

  return { app, root }
}

describe('HomeView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getLatestPlantings.mockResolvedValue([planting])
    mocks.getPlantingImpact.mockResolvedValue({ totalTrees: 12, totalPlantings: 1 })
  })

  it('shows accurate impact, abbreviated names, and a map link before tree preview', async () => {
    const { app, root } = await mountHomeView()

    const impact = root.querySelector('[aria-labelledby="planting-impact-heading"]')
    const preview = root.querySelector('[data-tree-preview]')

    expect(impact?.textContent).toContain('12')
    expect(root.textContent).toContain('Apfel')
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

  it('keeps successful feed visible and shows unavailable impact totals when summary fails', async () => {
    mocks.getLatestPlantings.mockResolvedValue([plantingWithTreeArray])
    mocks.getPlantingImpact.mockRejectedValue(new Error('impact failed'))

    const { app, root } = await mountHomeView()

    const impactTotals = [
      ...root.querySelectorAll('[aria-labelledby="planting-impact-heading"] article p:last-child'),
    ].map((entry) => entry.textContent?.trim())

    expect(impactTotals).toEqual(['–', '–'])
    expect(root.textContent).toContain('Apfel')
    expect(root.textContent).toContain('Mara W.')
    expect(root.querySelector('[role="alert"]')?.textContent).toContain(
      'Die Gesamtwirkung konnte nicht geladen werden.',
    )
    expect(root.querySelector('a[href="/map"]')).not.toBeNull()

    app.unmount()
  })

  it('renders latest entries while impact request is still pending', async () => {
    const impactDeferred = createDeferred<{ totalTrees: number; totalPlantings: number }>()
    mocks.getPlantingImpact.mockReturnValue(impactDeferred.promise)
    mocks.getLatestPlantings.mockResolvedValue([planting])

    const { app, root } = await mountHomeView()

    expect(root.textContent).toContain('Mara W.')
    expect(root.textContent).toContain('Apfel')
    expect(root.querySelector('a[href="/map"]')).not.toBeNull()
    expect(root.querySelector('[aria-label="Pflanzungen werden geladen"]')).toBeNull()

    impactDeferred.resolve({ totalTrees: 12, totalPlantings: 1 })
    await Promise.resolve()
    await nextTick()
    app.unmount()
  })
})
