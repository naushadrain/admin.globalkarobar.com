import {
    flexRender,
    getCoreRowModel,
    useReactTable,
    type ColumnFiltersState,
    type SortingState
} from '@tanstack/react-table';
import { X, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { useState } from 'react';
import type { MasterTableProps } from '../interface/table.interface';
import { createSelectionColumn } from './CreateSelectedCheckbox';
import DataTableWithShimmer from './TableShimmer';

export function MasterTable2<TData>({
    columns,
    data,
    rowSelection,
    setRowSelection,
    selectedCount = 0,
    globalFilter,
    enableRowSelection = false,
    loading = false,
    pageIndex = 1,
    pageSize = 10,
    setPageIndex,
    setPageSize,
    total
}: MasterTableProps<TData>) {
    const [sorting] = useState<SortingState>([]);
    const [columnFilters] = useState<ColumnFiltersState>([]);
    const selectionColumn = createSelectionColumn<TData>();

    // eslint-disable-next-line react-hooks/incompatible-library
    const table = useReactTable({
        data,
        columns: enableRowSelection
            ? [selectionColumn, ...columns]
            : columns,

        manualPagination: true,
        pageCount: Math.ceil(total / pageSize),
        getRowId: (row: any) => row._id,
        state: {
            sorting,
            columnFilters,
            globalFilter,
            rowSelection,
            pagination: {
                pageIndex,
                pageSize
            }
        },

        enableRowSelection: true,           
        onRowSelectionChange: setRowSelection, 

        onPaginationChange: updater => {
            const next: any =
                typeof updater === 'function'
                    ? updater({ pageIndex, pageSize })
                    : updater;

            setPageIndex(next.pageIndex);
            setPageSize(next.pageSize);
        },

        getCoreRowModel: getCoreRowModel(),
    });


    return (
        <div className='flex flex-col gap-4'>
            {selectedCount > 0 && (
                <div className="mt-4 px-4 py-3 bg-teal-50 border border-teal-200 rounded-lg flex items-center justify-between">
                    <span className="text-sm text-teal-700 font-medium">
                        {selectedCount} item(s) selected
                    </span>
                    <button
                        onClick={() => setRowSelection && setRowSelection({})}
                        className="text-teal-600 hover:text-teal-700 transition-colors"
                        aria-label="Clear selection"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>
            )}

            <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        {table.getHeaderGroups().map(headerGroup => (
                            <tr key={headerGroup.id} className="border-b border-gray-200">
                                {headerGroup.headers.map(header => (
                                    <th
                                        key={header.id}
                                        className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider"
                                    >
                                        {header.isPlaceholder
                                            ? null
                                            : flexRender(
                                                header.column.columnDef.header,
                                                header.getContext()
                                            )}
                                    </th>
                                ))}
                            </tr>
                        ))}
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                        {loading ? (
                            <DataTableWithShimmer
                                columnCount={table.getAllLeafColumns().length}
                                rowCount={6}
                            />
                        ) : table.getRowModel().rows.length > 0 ? (
                            table.getRowModel().rows.map(row => (
                                <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                                    {row.getVisibleCells().map(cell => (
                                        <td key={cell.id} className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={columns.length} className="text-center py-8">
                                    <img
                                        src="https://ouch-prod-var-cdn.icons8.com/xd/illustrations/thumbs/zGO_bxBjH8p8Sjgd.webp"
                                        alt="No Data"
                                        className="mx-auto mb-4 w-48 h-48 opacity-50"
                                    />
                                    <p className="text-gray-500 text-sm">No data available</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Enhanced Pagination */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-2 py-3">
                {/* Page info and rows per page */}
                <div className="flex items-center gap-4">
                    <div className="text-sm text-gray-700">
                        Showing{' '}
                        <span className="font-semibold">
                            {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}
                        </span>
                        {' '}-{' '}
                        <span className="font-semibold">
                            {Math.min(
                                (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                                data.length
                            )}
                        </span>
                        {' '}of{' '}
                        <span className="font-semibold">{data.length}</span>
                        {' '}entries
                    </div>

                    {/* Page size selector */}
                    <div className="flex items-center gap-2">
                        <label htmlFor="pageSize" className="text-sm text-gray-700">
                            Rows per page:
                        </label>
                        <select
                            id="pageSize"
                            value={table.getState().pagination.pageSize}
                            onChange={(e) => table.setPageSize(Number(e.target.value))}
                            className="border border-gray-300 rounded-md px-3 py-1.5 text-sm bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-colors"
                        >
                            {[5, 10, 20, 30, 50, 100].map(size => (
                                <option key={size} value={size}>
                                    {size}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Navigation buttons */}
                <div className="flex items-center gap-2">
                    <div className="text-sm text-gray-700 mr-2">
                        Page{' '}
                        <span className="font-semibold">
                            {table.getState().pagination.pageIndex + 1}
                        </span>
                        {' '}of{' '}
                        <span className="font-semibold">
                            {table.getPageCount()}
                        </span>
                    </div>

                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => table.setPageIndex(1)}
                            disabled={!table.getCanPreviousPage()}
                            className="p-2 rounded-md border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white transition-colors"
                            aria-label="First page"
                        >
                            <ChevronsLeft className="w-4 h-4 text-gray-600" />
                        </button>

                        <button
                            onClick={() => table.previousPage()}
                            disabled={!table.getCanPreviousPage()}
                            className="p-2 rounded-md border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white transition-colors"
                            aria-label="Previous page"
                        >
                            <ChevronLeft className="w-4 h-4 text-gray-600" />
                        </button>

                        <button
                            onClick={() => table.nextPage()}
                            disabled={!table.getCanNextPage()}
                            className="p-2 rounded-md border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white transition-colors"
                            aria-label="Next page"
                        >
                            <ChevronRight className="w-4 h-4 text-gray-600" />
                        </button>

                        <button
                            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                            disabled={!table.getCanNextPage()}
                            className="p-2 rounded-md border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white transition-colors"
                            aria-label="Last page"
                        >
                            <ChevronsRight className="w-4 h-4 text-gray-600" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}