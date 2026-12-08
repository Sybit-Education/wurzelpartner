/**
 * Adapterfunktion(en) zur Übersetzung von Middleware-Responses
 * in das Frontend-interne `ListResponse<T>`-Format.
 */

export interface MiddlewarePaginatedResponse<T> {
  data: T[]
  meta: {
    page: number
    take: number
    total: number
    pageCount?: number
    [key: string]: unknown
  }
}

/**
 * Wandelt das Middleware-Pagination-Format in das Frontend-Format um.
 */
export function adaptMiddlewareListResponse<T>(response: MiddlewarePaginatedResponse<T>): {
  list: T[]
  pageInfo: {
    totalRows: number
    page: number
    pageSize: number
    isFirstPage: boolean
    isLastPage: boolean
  }
} {
  if (
    !response ||
    !Array.isArray(response.data) ||
    !response.meta ||
    !Number.isSafeInteger(response.meta.page) ||
    response.meta.page < 1 ||
    !Number.isSafeInteger(response.meta.take) ||
    response.meta.take < 0 ||
    !Number.isSafeInteger(response.meta.total) ||
    response.meta.total < 0 ||
    response.data.length > response.meta.take
  ) {
    throw new Error('Invalid middleware list response')
  }

  const { data, meta } = response
  const page = meta.page
  const pageSize = meta.take
  const total = meta.total
  const pageCount = pageSize > 0 ? Math.ceil(total / pageSize) : 0

  return {
    list: data,
    pageInfo: {
      totalRows: total,
      page,
      pageSize,
      isFirstPage: page === 1,
      isLastPage: total === 0 || page >= pageCount,
    },
  }
}
