'use client'

import React, { useState, useMemo } from 'react'
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { twMerge } from 'tailwind-merge'

export interface Column<T> {
  key: string
  header: string
  render?: (item: T, index: number) => React.ReactNode
  sortable?: boolean
  className?: string
}

interface TableProps<T> {
  columns: Column<T>[]
  data: T[]
  keyExtractor: (item: T) => string
  onRowClick?: (item: T) => void
  searchable?: boolean
  searchKeys?: (keyof T)[]
  sortable?: boolean
  defaultSortKey?: string
  defaultSortDirection?: 'asc' | 'desc'
  emptyMessage?: string
  className?: string
  pagination?: {
    pageSize?: number
    showPageSizeSelector?: boolean
  }
}

export function Table<T>({
  columns,
  data,
  keyExtractor,
  onRowClick,
  searchable = false,
  searchKeys = [],
  sortable = true,
  defaultSortKey,
  defaultSortDirection = 'asc',
  emptyMessage = 'No data available',
  className,
  pagination,
}: TableProps<T>) {
  const [searchTerm, setSearchTerm] = useState('')
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(
    defaultSortKey ? { key: defaultSortKey, direction: defaultSortDirection } : null
  )
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(pagination?.pageSize || 10)

  const filteredData = useMemo(() => {
    let result = [...data]

    if (searchTerm && searchKeys.length > 0) {
      const term = searchTerm.toLowerCase()
      result = result.filter((item) =>
        searchKeys.some((key) => String(item[key]).toLowerCase().includes(term))
      )
    }

    if (sortConfig && sortable) {
      result.sort((a, b) => {
        const aVal = a[sortConfig.key as keyof T]
        const bVal = b[sortConfig.key as keyof T]
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1
        return 0
      })
    }

    return result
  }, [data, searchTerm, searchKeys, sortConfig, sortable])

  const paginatedData = useMemo(() => {
    if (!pagination) return filteredData
    const start = (currentPage - 1) * pageSize
    return filteredData.slice(start, start + pageSize)
  }, [filteredData, currentPage, pageSize, pagination])

  const totalPages = Math.ceil(filteredData.length / pageSize)

  const handleSort = (key: string) => {
    if (!sortable) return
    setSortConfig((current) => ({
      key,
      direction: current?.key === key && current.direction === 'asc' ? 'desc' : 'asc',
    }))
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)))
  }

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize)
    setCurrentPage(1)
  }

  return (
    <div className={twMerge('w-full overflow-hidden rounded-xl border border-logistics-slate-200 bg-white', className)}>
      {searchable && (
        <div className="p-4 border-b border-logistics-slate-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-logistics-slate-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-logistics-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-logistics-navy-500 focus:border-logistics-navy-500"
            />
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-logistics-slate-50">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={twMerge(
                    'px-4 py-3 text-left text-xs font-semibold text-logistics-slate-600 uppercase tracking-wider',
                    column.className,
                    column.sortable && sortable && 'cursor-pointer hover:bg-logistics-slate-100 select-none'
                  )}
                  onClick={() => column.sortable && handleSort(column.key)}
                >
                  <div className="flex items-center gap-1.5">
                    {column.header}
                    {column.sortable && sortable && sortConfig?.key === column.key && (
                      sortConfig.direction === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-logistics-slate-200">
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center text-logistics-slate-500">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              paginatedData.map((item, index) => (
                <tr
                  key={keyExtractor(item)}
                  className={twMerge(
                    'transition-colors',
                    onRowClick && 'cursor-pointer hover:bg-logistics-slate-50'
                  )}
                  onClick={() => onRowClick?.(item)}
                >
                  {columns.map((column) => (
                    <td key={column.key} className={twMerge('px-4 py-3 text-sm text-logistics-slate-700', column.className)}>
                      {column.render ? column.render(item, index) : String(item[column.key as keyof T])}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && totalPages > 1 && (
        <div className="px-4 py-3 border-t border-logistics-slate-200 flex items-center justify-between">
          <div className="text-sm text-logistics-slate-600">
            Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, filteredData.length)} of {filteredData.length} results
          </div>
          <div className="flex items-center gap-2">
            {pagination.showPageSizeSelector && (
              <select
                value={pageSize}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                className="px-3 py-1.5 text-sm border border-logistics-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-logistics-navy-500"
              >
                {[10, 25, 50, 100].map((size) => (
                  <option key={size} value={size}>
                    {size} per page
                  </option>
                ))}
              </select>
            )}
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className={twMerge(
                'p-2 rounded-lg text-logistics-slate-600 hover:bg-logistics-slate-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
                currentPage === 1 && 'opacity-50 cursor-not-allowed'
              )}
              aria-label="Previous page"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                let pageNum: number
                if (totalPages <= 5) {
                  pageNum = i + 1
                } else if (currentPage <= 3) {
                  pageNum = i + 1
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i
                } else {
                  pageNum = currentPage - 2 + i
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={twMerge(
                      'w-8 h-8 rounded-lg text-sm font-medium transition-colors',
                      pageNum === currentPage
                        ? 'bg-logistics-navy-900 text-white'
                        : 'text-logistics-slate-600 hover:bg-logistics-slate-100'
                    )}
                  >
                    {pageNum}
                  </button>
                )
              })}
            </div>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={twMerge(
                'p-2 rounded-lg text-logistics-slate-600 hover:bg-logistics-slate-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
                currentPage === totalPages && 'opacity-50 cursor-not-allowed'
              )}
              aria-label="Next page"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}