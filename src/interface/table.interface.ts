
import type { ColumnFiltersState, OnChangeFn, RowSelectionState, SortingState } from "@tanstack/react-table";


export interface IPagination {
    totalPage: number;
    onClick: (params: { page?: number; limit?: number }) => void;
    currentPage: number;
    limit: number;
}

export interface ITableData {
    [key: string]: any;
}



export interface ITableColumn {
    key: string;
    title: string;
    render?: (data: { row: ITableData; index: number }) => React.ReactNode;
}
export interface IMasterTable {
    columns: { key: string; title: string }[];
    rows: ITableData[];
    loading: boolean;
    pagination?: IPagination;
    color?: string
    textcolor?: string
    searchable?: boolean;
    searchPlaceholder?: string;
    onSearch?: (searchTerm: string) => void;
    isApi?: boolean
}


export interface ITableRows {
    columns: ITableColumn[];
    rows: ITableData[];
    loading: boolean;
}


export interface ITableHeader {
    columns: {
        key: string;
        title: string;
    }[];
    loading: boolean;
    color?: string;
    textcolor?: string
    onSort?: (key: string) => void;
}



export interface MasterTableProps<TData> {
    columns: any[];
    data: TData[];
    onSortingChange?: (updater: (value: SortingState) => SortingState) => void;
    onColumnFiltersChange?: (updater: (value: ColumnFiltersState) => ColumnFiltersState) => void;
    onRowSelectionChange?: (updater: (value: RowSelectionState) => RowSelectionState) => void;
    sorting?: SortingState;
    columnFilters?: ColumnFiltersState;
    loading?: boolean;
    pagination?: boolean;
    color?: string;
    textcolor?: string;
    searchable?: boolean;
    isApi?: boolean;
    pageCount?: number;
    canPreviousPage?: boolean;
    canNextPage?: boolean;
    gotoPage?: (updater: (value: number) => number) => void;
    nextPage?: () => void;
    previousPage?: () => void;
    setRowSelection?: OnChangeFn<RowSelectionState>;
    rowSelection?: RowSelectionState;
    selectedCount?: number;
    setGlobalFilter?: (value: string) => void;
    globalFilter?: string;
    enableRowSelection?: boolean;
    pageIndex?: number;
    pageSize?: number;
    setPageIndex: (updater: (value: number) => number) => void
    setPageSize: (updater: (value: number) => number) => void,
    total: number
}
