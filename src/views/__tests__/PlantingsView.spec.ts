// @vitest-environment jsdom

import { createApp, nextTick } from 'vue'
import { latLng } from 'leaflet'
import { createMemoryHistory, createRouter } from 'vue-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { PlantedTree } from '@/models/planted_tree'
import PlantingsView from '../PlantingsView.vue'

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

function makePlanting(id: number, username: string, treeName: string, amount: number): PlantedTree {
  return {
    id,
    amount,
    message: '',
    created_at: new Date('2026-01-01T12:00:00Z'),
    users: [{ id, username, email: '', password: '' }],
    treeInfo: { id, name: treeName, picture: [], klimaeignung: '' },
    location: { id, name: 'Seepark', geoLocation: '', latLang: latLng(47.7, 8.9) },
  }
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

async function mountPlantingsView() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: PlantingsView },
      { path: '/plantings', name: 'plantings', component: PlantingsView },
      { path: '/map', name: 'map', component: PlantingsView },
    ],
  })
  await router.push('/plantings')
  await router.isReady()
  const root = document.createElement('div')
  const app = createApp(PlantingsView)
  app.use(router)
  app.mount(root)
  await Promise.resolve()
  await Promise.resolve()
  await nextTick()
  return { app, root }
}

const firstPlanting = makePlanting(1, 'Mara Weber', 'Apfel', 3)
const secondPlanting = makePlanting(2, 'Leonie König', 'Birke', 9)

describe('PlantingsView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getLatestPlantings.mockResolvedValue([firstPlanting, secondPlanting])
    mocks.getPlantingImpact.mockResolvedValue({ totalTrees: 12, totalPlantings: 2 })
  })

  it('shows real impact, protects names, links the map, and keeps search working', async () => {
    const { app, root } = await mountPlantingsView()
    const impact = root.querySelector('[aria-labelledby="planting-impact-heading"]')

    expect(impact?.textContent).toContain('12')
    expect(impact?.textContent).toContain('2')
    expect(root.textContent).toContain('Mara W.')
    expect(root.textContent).not.toContain('Mara Weber')
    expect(
      [...root.querySelectorAll('[title]')]
        .map((element) => element.getAttribute('title'))
        .join(' '),
    ).not.toContain('Mara Weber')
    expect(root.querySelector('a[href="/map"]')).not.toBeNull()
    expect(root.textContent).not.toContain('47.7')

    const search = root.querySelector<HTMLInputElement>('#planting-search')
    expect(search).not.toBeNull()
    search!.value = 'Birke'
    search!.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()

    expect(root.textContent).toContain('Leonie K.')
    expect(root.textContent).not.toContain('Mara W.')
    app.unmount()
  })

  it('renders latest entries while impact request is still pending', async () => {
    const impactDeferred = createDeferred<{ totalTrees: number; totalPlantings: number }>()
    mocks.getPlantingImpact.mockReturnValue(impactDeferred.promise)
    mocks.getLatestPlantings.mockResolvedValue([firstPlanting, secondPlanting])

    const { app, root } = await mountPlantingsView()

    expect(root.textContent).toContain('Mara W.')
    expect(root.textContent).toContain('Leonie K.')
    expect(root.querySelector('[aria-label="Pflanzungen werden geladen"]')).toBeNull()
    expect(root.querySelector('a[href="/map"]')).not.toBeNull()

    impactDeferred.resolve({ totalTrees: 12, totalPlantings: 2 })
    await Promise.resolve()
    await nextTick()
    app.unmount()
  })
})
