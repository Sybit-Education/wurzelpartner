import { describe, expect, it, vi } from 'vitest'
import { NocoDBService } from '../nocodbService'
import { TreePlantingService } from '../treePlantingService'

describe('TreePlantingService', () => {
  it('sums amounts across all pages and includes linked locations', async () => {
    const getRecords = vi
      .fn()
      .mockResolvedValueOnce({
        list: [{ amount: 3 }, { amount: 4 }],
        pageInfo: { totalRows: 3, page: 1, pageSize: 2, isFirstPage: true, isLastPage: false },
      })
      .mockResolvedValueOnce({
        list: [{ amount: 5 }],
        pageInfo: { totalRows: 3, page: 2, pageSize: 1, isFirstPage: false, isLastPage: true },
      })
      .mockResolvedValueOnce({
        list: [],
        pageInfo: { totalRows: 3, page: 1, pageSize: 5, isFirstPage: true, isLastPage: true },
      })
    const nocoDB = { registerTable: vi.fn(), getRecords } as unknown as NocoDBService
    const service = new TreePlantingService(nocoDB)

    await expect(service.getPlantingImpact()).resolves.toEqual({
      totalTrees: 12,
      totalPlantings: 3,
    })
    expect(getRecords).toHaveBeenNthCalledWith(2, 'Planted_Trees', {
      fields: 'Amount',
      limit: 100,
      offset: 2,
    })
    await service.getLatestPlantings(5)
    expect(getRecords.mock.calls[2]?.[1].fields).toContain('Location')
  })
})
