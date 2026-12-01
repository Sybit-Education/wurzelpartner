// @vitest-environment jsdom
import { createApp, nextTick } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { getAllTrees } = vi.hoisted(() => ({
  getAllTrees: vi.fn(),
}))

vi.mock('@/services/treeInfoService', () => ({
  TreeInfoService: class {
    getAllTrees = getAllTrees
  },
}))

import TreeInfoPreview from '../TreeInfoPreview.vue'

describe('TreeInfoPreview', () => {
  beforeEach(() => {
    getAllTrees.mockReset()
    getAllTrees.mockResolvedValue({
      list: Array.from({ length: 8 }, (_, index) => ({
        id: index + 1,
        name: `Geladener Baum ${index + 1}`,
        picture: [],
      })),
      pageInfo: { totalRows: 8, page: 1, pageSize: 8, isFirstPage: true, isLastPage: true },
    })
  })

  it('shows a stable random selection from loaded trees and fetches only once', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: { template: '<div />' } },
        { path: '/trees', component: { template: '<div />' } },
        {
          path: '/tree/:id',
          name: 'tree-details',
          component: { template: '<div />' },
        },
      ],
    })
    await router.push('/')
    await router.isReady()
    const root = document.createElement('div')
    const app = createApp(TreeInfoPreview)
    app.use(router)
    app.mount(root)

    await Promise.resolve()
    await nextTick()
    const names = Array.from(root.querySelectorAll('h3'), (heading) => heading.textContent)

    expect(names).toHaveLength(3)
    expect(names.every((name) => name?.startsWith('Geladener Baum '))).toBe(true)
    expect(getAllTrees).toHaveBeenCalledOnce()

    await nextTick()
    expect(Array.from(root.querySelectorAll('h3'), (heading) => heading.textContent)).toEqual(names)
    expect(getAllTrees).toHaveBeenCalledOnce()

    app.unmount()
    vi.restoreAllMocks()
  })
})
