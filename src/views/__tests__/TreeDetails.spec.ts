// @vitest-environment jsdom
import { createApp, nextTick } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mockTree = vi.hoisted(() => ({
  id: '1',
  name: 'Eiche',
  description: '**Alter Baum**',
  picture: [] as { signedUrl?: string }[],
}))

vi.mock('vue-router', () => ({
  useRoute: () => ({ params: { id: '1' } }),
}))

vi.mock('@/services/treeInfoService', () => ({
  TreeInfoService: class {
    getTreeById() {
      return Promise.resolve(mockTree)
    }
  },
}))

import TreeDetails from '../TreeDetails.vue'

describe('TreeDetails', () => {
  beforeEach(() => {
    mockTree.id = '1'
    mockTree.name = 'Eiche'
    mockTree.description = '**Alter Baum**'
    mockTree.picture = []
  })

  async function mountTreeDetails() {
    const root = document.createElement('div')
    const app = createApp(TreeDetails)
    app.mount(root)
    await Promise.resolve()
    await nextTick()
    return { app, root }
  }

  it('renders the tree description as Markdown', async () => {
    const { app, root } = await mountTreeDetails()

    expect(root.querySelector('strong')?.textContent).toBe('Alter Baum')
    app.unmount()
  })

  it('does not render an image when the tree has no picture', async () => {
    const { app, root } = await mountTreeDetails()

    expect(root.querySelector('img')).toBeNull()
    app.unmount()
  })

  it('renders a picture with its signed URL and tree name as alt text', async () => {
    mockTree.picture = [{ signedUrl: 'https://example.com/eiche.jpg' }]
    const { app, root } = await mountTreeDetails()
    const image = root.querySelector('img')

    expect(image?.getAttribute('src')).toBe('https://example.com/eiche.jpg')
    expect(image?.getAttribute('alt')).toBe('Eiche')
    app.unmount()
  })

  it('hides the image when loading it fails', async () => {
    mockTree.picture = [{ signedUrl: 'https://example.com/eiche.jpg' }]
    const { app, root } = await mountTreeDetails()

    root.querySelector('img')?.dispatchEvent(new Event('error'))
    await nextTick()

    expect(root.querySelector('img')).toBeNull()
    app.unmount()
  })
})
