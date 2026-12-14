// @vitest-environment jsdom
import { createApp, h, nextTick, ref } from 'vue'
import { describe, expect, it } from 'vitest'
import MarkdownContent from '../MarkdownContent.vue'

describe('MarkdownContent', () => {
  it('renders Markdown and updates when the content changes', async () => {
    const content = ref('## Baum\n\n**Stark** und [mehr](https://example.com)\n\n- Blatt')
    const root = document.createElement('div')
    const app = createApp({ render: () => h(MarkdownContent, { content: content.value }) })
    app.mount(root)

    expect(root.querySelector('h2')?.textContent).toBe('Baum')
    expect(root.querySelector('strong')?.textContent).toBe('Stark')
    expect(root.querySelector('a')?.getAttribute('href')).toBe('https://example.com')
    expect(root.querySelector('li')?.textContent).toBe('Blatt')

    content.value = '*Neu*'
    await nextTick()
    expect(root.querySelector('em')?.textContent).toBe('Neu')
    expect(root.querySelector('h2')).toBeNull()
    app.unmount()
  })

  it('does not render executable HTML or unsafe links', () => {
    const content =
      '<script>window.attack = true</script>\n\n<img src=x onerror="window.attack=true">\n\n[bad](javascript:alert(1))'
    const root = document.createElement('div')
    const app = createApp(MarkdownContent, { content })
    app.mount(root)

    expect(root.querySelector('script')).toBeNull()
    expect(root.querySelector('img')).toBeNull()
    expect(root.querySelector('[onerror]')).toBeNull()
    expect(root.querySelector('a')).toBeNull()
    expect(root.textContent).toContain('[bad](javascript:alert(1))')
    app.unmount()
  })
})
