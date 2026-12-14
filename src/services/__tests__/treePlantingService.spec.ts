import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  getRecords: vi.fn(),
}))

vi.mock('../nocodbService', () => ({
  NocoDBService: class {
    registerTable = vi.fn()
    getRecords = mocks.getRecords
  },
}))

import { TreePlantingService } from '../treePlantingService'

const pageInfo = {
  totalRows: 0,
  page: 1,
  pageSize: 100,
  isFirstPage: true,
  isLastPage: true,
}

describe('TreePlantingService', () => {
  beforeEach(() => {
    mocks.getRecords.mockReset()
  })

  it('collects linked location IDs across all pages', async () => {
    mocks.getRecords
      .mockResolvedValueOnce({
        list: [
          { id: 1, isPlanted: true, lTAR_Locations: [{ id: 20 }, { id: '21' }] },
          { id: 2, isPlanted: 'true', lTAR_Locations: { id: 22 } },
          { id: 3, isPlanted: true, lTAR_Locations: 23 },
          { id: 4, isPlanted: false, lTAR_Locations: { id: 99 } },
        ],
        pageInfo: { ...pageInfo, totalRows: 5 },
      })
      .mockResolvedValueOnce({
        list: [{ id: 5, isPlanted: true, lTAR_Locations: 24 }],
        pageInfo: { ...pageInfo, totalRows: 5 },
      })

    const service = new TreePlantingService()

    await expect(service.getPlantedLocationIds()).resolves.toEqual(
      new Set(['20', '21', '22', '23', '24']),
    )
    expect(mocks.getRecords).toHaveBeenNthCalledWith(1, 'Planted_Trees', {
      fields: 'id,LTAR_Locations,isPlanted',
      limit: 100,
      offset: 0,
    })
    expect(mocks.getRecords).toHaveBeenNthCalledWith(2, 'Planted_Trees', {
      fields: 'id,LTAR_Locations,isPlanted',
      limit: 100,
      offset: 4,
    })
  })
})
