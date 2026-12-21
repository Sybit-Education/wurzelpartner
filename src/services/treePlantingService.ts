import { NocoDBService } from './nocodbService'
import type { PlantedTree } from '@/models/planted_tree'

interface PlantedTreeLocationRecord {
  id: string | number
  isPlanted?: boolean | string | null
  lTAR_Locations?:
    { id?: string | number } | Array<{ id?: string | number }> | string | number | null
}

/**
 * Service für den Zugriff auf die Planted_Trees Tabelle
 */
export class TreePlantingService {
  readonly nocoDBService: NocoDBService
  private readonly tableName = 'Planted_Trees'

  // Link-Feld-IDs aus der NocoDB-Konfiguration
  private readonly userLinkFieldId = 'cjuyqc9lsmd6gtt'
  private readonly locationLinkFieldId = 'c3srq76puht2tyn'
  private readonly treeInfoLinkFieldId = 'cowtx44w8kcieoy'

  constructor(nocoDBService?: NocoDBService) {
    this.nocoDBService = nocoDBService || new NocoDBService()
    this.nocoDBService.registerTable(this.tableName, 'm7olw134y8mzyce')
  }

  /**
   * Gibt die neuesten Pflanzungen mit ihren verknüpften Benutzern zurück
   */
  async getLatestPlantings(limit = 5): Promise<PlantedTree[]> {
    const response = await this.nocoDBService.getRecords<PlantedTree>(this.tableName, {
      fields: 'Id, Amount, Message, created_time, User, TreeInfo, Location',
      sort: '-created_time',
      limit,
    })
    return response.list
  }

  async getPlantingImpact(): Promise<{ totalTrees: number; totalPlantings: number }> {
    const limit = 100
    let offset = 0
    let totalTrees = 0
    let totalPlantings = 0

    while (true) {
      const response = await this.nocoDBService.getRecords<Pick<PlantedTree, 'amount'>>(
        this.tableName,
        { fields: 'Amount', limit, offset },
      )
      totalPlantings = response.pageInfo.totalRows
      totalTrees += response.list.reduce((sum, planting) => sum + (Number(planting.amount) || 0), 0)
      if (response.pageInfo.isLastPage || response.list.length === 0) break
      offset += response.list.length
    }

    return { totalTrees, totalPlantings }
  }

  /**
   * Pflanzt einen neuen Baum (oder mehrere), indem ein neuer Eintrag in der Planted_Trees Tabelle erstellt wird
   * @param treeData Daten des zu pflanzenden Baums
   * @returns Der neu gepflanzte Baum
   */
  async createTree(treeData: PlantedTree): Promise<PlantedTree | null> {
    const [newTree] = await this.nocoDBService.createRecords<PlantedTree, PlantedTree>(
      this.tableName,
      treeData,
    )
    return newTree ?? null
  }

  async getPlantedLocationIds(): Promise<Set<string>> {
    const plantedLocationIds = new Set<string>()
    let recordsLoaded = 0
    let totalRows = Number.POSITIVE_INFINITY
    const pageSize = 100

    while (recordsLoaded < totalRows) {
      const response = await this.nocoDBService.getRecords<PlantedTreeLocationRecord>(
        this.tableName,
        {
          fields: 'id,LTAR_Locations,isPlanted',
          limit: pageSize,
          offset: recordsLoaded,
        },
      )

      for (const record of response.list) {
        if (record.isPlanted !== true && record.isPlanted !== 'true') {
          continue
        }

        const linkedLocations = Array.isArray(record.lTAR_Locations)
          ? record.lTAR_Locations
          : [record.lTAR_Locations]

        for (const linkedLocation of linkedLocations) {
          const locationId =
            typeof linkedLocation === 'object' && linkedLocation !== null
              ? linkedLocation.id
              : linkedLocation

          if (locationId !== undefined && locationId !== null && locationId !== '') {
            plantedLocationIds.add(String(locationId))
          }
        }
      }

      recordsLoaded += response.list.length
      totalRows = response.pageInfo.totalRows
      if (response.list.length === 0) {
        break
      }
    }

    return plantedLocationIds
  }

  /**
   * Verknüpft einen Benutzer mit einem gepflanzten Baum
   * @param treePlantedId ID des gepflanzten Baums
   * @param userId ID des Benutzers
   */
  async linkUser(treePlantedId: string | number, userId: string | number): Promise<boolean> {
    return await this.nocoDBService.linkRecords(
      this.tableName,
      this.userLinkFieldId,
      treePlantedId,
      [{ id: userId }],
    )
  }

  /**
   * Verknüpft einen Standort mit einem gepflanzten Baum
   * @param treePlantedId ID des gepflanzten Baums
   * @param locationId ID des Standorts
   */
  async linkLocation(
    treePlantedId: string | number,
    locationId: string | number,
  ): Promise<boolean> {
    return await this.nocoDBService.linkRecords(
      this.tableName,
      this.locationLinkFieldId,
      treePlantedId,
      [{ id: locationId }],
    )
  }

  /**
   * Verknüpft eine Baumart mit einem gepflanzten Baum
   * @param treePlantedId ID des gepflanzten Baums
   * @param treeInfoId ID der Baumart (TreeInfo)
   */
  async linkTreeInfo(
    treePlantedId: string | number,
    treeInfoId: string | number,
  ): Promise<boolean> {
    return await this.nocoDBService.linkRecords(
      this.tableName,
      this.treeInfoLinkFieldId,
      treePlantedId,
      [{ id: treeInfoId }],
    )
  }
}
