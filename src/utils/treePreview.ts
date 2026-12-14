import type { TreeInfo } from '@/models/treeInfo'

const minimumPreviewSize = 3
const maximumPreviewSize = 4

export function selectRandomTreePreview(
  trees: readonly TreeInfo[],
  random: () => number = Math.random,
): TreeInfo[] {
  const shuffledTrees = [...trees]

  for (let index = shuffledTrees.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1))
    ;[shuffledTrees[index], shuffledTrees[swapIndex]] = [
      shuffledTrees[swapIndex],
      shuffledTrees[index],
    ]
  }

  const previewSize =
    trees.length < minimumPreviewSize
      ? trees.length
      : Math.min(
          trees.length,
          minimumPreviewSize + Math.floor(random() * (maximumPreviewSize - minimumPreviewSize + 1)),
        )

  return shuffledTrees.slice(0, previewSize)
}
