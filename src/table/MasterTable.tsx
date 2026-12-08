/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import type { IMasterTable } from "../interface/table.interface";
import Pagination from "./Pagination";
import TableBody from "./TableBody";
import TableHead from "./TableHead";


const MasterTable: React.FC<IMasterTable> = ({
    columns,
    loading,
    pagination,
    rows,
    color,
    textcolor,
    searchable = true,
    searchPlaceholder = "Search...",
    onSearch,
    isApi = false,
}) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [limit, setLimit] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);

    const [sortKey, setSortKey] = useState("");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

    const handleSort = (key: string) => {
        if (sortKey === key) {
            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
        } else {
            setSortKey(key);
            setSortOrder("asc");
        }
    };

    const getSortedRows = (data: any) => {
        if (!sortKey) return data;

        return [...data].sort((a, b) => {
            const aVal = a[sortKey]?.toString().toLowerCase() || "";
            const bVal = b[sortKey]?.toString().toLowerCase() || "";

            if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
            if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
            return 0;
        });
    };

    const filteredRows = onSearch
        ? rows
        : rows.filter((row) =>
            columns.some((column) => {
                const value = row[column.key]?.toString().toLowerCase() || "";
                return value.includes(searchTerm.toLowerCase());
            })
        );

    console.log(getSortedRows(filteredRows), "sortedRows")
    const sortedRows = isApi ? filteredRows : getSortedRows(filteredRows);

    const totalItems = sortedRows.length;
    const totalPage = Math.ceil(totalItems / limit);

    const finalRows = isApi
        ? rows
        : sortedRows.slice((currentPage - 1) * limit, currentPage * limit);

    const handlePaginationClick = ({ page, limit: newLimit }: { page?: number; limit?: number }) => {
        if (isApi && pagination?.onClick) {
            pagination.onClick({ page, limit: newLimit });
        } else {
            if (page) setCurrentPage(page);
            if (newLimit) {
                setLimit(newLimit);
                setCurrentPage(1);
            }
        }
    };

    return (
        <div className="h-full py-2 mb-8 bg-white w-full overflow-x-scroll">
            {searchable && (
                <div className="flex justify-end pb-2">
                    <div>
                        <input
                            type="text"
                            placeholder={searchPlaceholder}
                            className={`h-[35px] w-full placeholder:text-[15px] placeholder:text-[#616161]-400 focus:outline-none px-1 border rounded-md focus:ring-0 border-gray-400`}
                            value={searchTerm}
                            onChange={(e) => {
                                const value = e.target.value;
                                setSearchTerm(value);
                                setCurrentPage(1);

                                if (onSearch) {
                                    onSearch(value);
                                }
                            }}

                        />
                    </div>
                </div>
            )}

            <div className="w-full overflow-x-scroll rounded-md">
                <table className="w-full bg-white">
                    <TableHead
                        columns={columns}
                        loading={loading}
                        color={color}
                        textcolor={textcolor}
                        onSort={handleSort}
                        sortKey={sortKey}
                        sortOrder={sortOrder}
                    />
                    <TableBody columns={columns} rows={finalRows} loading={loading} />
                </table>
            </div>

            {(isApi ? pagination : totalItems > limit) && (
                <Pagination
                    currentPage={isApi ? pagination?.currentPage || 1 : currentPage}
                    totalPage={isApi ? pagination?.totalPage || 1 : totalPage}
                    limit={isApi ? pagination?.limit || 10 : limit}
                    onClick={handlePaginationClick}
                />
            )}
        </div>
    );
};



export default MasterTable;