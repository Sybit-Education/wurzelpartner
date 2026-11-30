// @vitest-environment jsdom
import { createApp, nextTick } from 'vue'
import { describe, expect, it, vi } from 'vitest'

vi.mock('vue-router', () => ({
  useRoute: () => ({ params: { id: '1' } }),
}))

vi.mock('@/services/treeInfoService', () => ({
  TreeInfoService: class {
    getTreeById() {
      return Promise.resolve({
        id: '1',
        name: 'Eiche',
        description: '**Alter Baum**',
        picture: [],
      })
    }
  },
}))

import TreeDetails from '../TreeDetails.vue'

describe('TreeDetails', () => {
  it('renders the tree description as Markdown', async () => {
    const root = document.createElement('div')
    const app = createApp(TreeDetails)
    app.mount(root)
    await Promise.resolve()
    await nextTick()

    expect(root.querySelector('strong')?.textContent).toBe('Alter Baum')
    app.unmount()
  })
})
