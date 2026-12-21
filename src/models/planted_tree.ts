import type { UserInfo } from './userInfo'
import type { Location } from './location'
import type { TreeInfo } from './treeInfo'

export interface PlantedTree {
  id: string | number
  message?: string
  users: UserInfo[]
  treeInfo?: TreeInfo | TreeInfo[]
  location?: Location | Location[]
  amount: number
  created_at: Date
}
