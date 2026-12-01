import { describe, expect, it } from 'vitest'
import type { TreeInfo } from '@/models/treeInfo'
import { selectRandomTreePreview } from '../treePreview'

const loadedTrees = Array.from({ length: 10 }, (_, index): TreeInfo => ({
  id: index + 1,
  name: `Baum ${index + 1}`,
  picture: [],
}))

describe('selectRandomTreePreview', () => {
  it('selects three or four unique trees from the loaded records', () => {
    for (const randomValue of [0, 0.99]) {
      const selected = selectRandomTreePreview(loadedTrees, () => randomValue)

      expect(selected.length).toBe(randomValue === 0 ? 3 : 4)
      expect(new Set(selected.map((tree) => tree.id)).size).toBe(selected.length)
      expect(selected.every((tree) => loadedTrees.includes(tree))).toBe(true)
    }
  })

  it('returns all available records when fewer than three were loaded', () => {
    expect(selectRandomTreePreview(loadedTrees.slice(0, 2), () => 0.5)).toEqual(
      loadedTrees.slice(0, 2),
    )
  })

  it('can select different records for different page visits', () => {
    const firstVisit = selectRandomTreePreview(loadedTrees, () => 0)
    const secondVisit = selectRandomTreePreview(loadedTrees, () => 0.99)

    expect(firstVisit.map((tree) => tree.id)).not.toEqual(secondVisit.map((tree) => tree.id))
  })
})
