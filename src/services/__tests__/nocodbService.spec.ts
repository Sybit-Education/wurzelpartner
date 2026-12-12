import { describe, expect, it, vi } from 'vitest'
import { ApiClient } from '../apiClient'
import { NocoDBService } from '../nocodbService'

describe('NocoDBService', () => {
  it('uses the NocoDB record ID field when linking records', async () => {
    const apiClient = new ApiClient({ baseURL: 'http://localhost', apiKey: 'test' })
    const post = vi.spyOn(apiClient, 'post').mockResolvedValue(true)
    const service = new NocoDBService(apiClient)
    service.registerTable('plantedTrees', 'table-id')

    await service.linkRecords('plantedTrees', 'location-field-id', 7, [{ id: 42 }])

    expect(post).toHaveBeenCalledWith('/api/v2/tables/table-id/links/location-field-id/records/7', [
      { Id: 42 },
    ])
  })
})
