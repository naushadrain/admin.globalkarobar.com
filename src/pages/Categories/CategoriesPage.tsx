import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import React, { useState } from "react";
import { TableAction } from "../../components/TableAction";
import { MasterTable2 } from "../../masterTable/MasterTable2";
import { PageHeader } from "../../masterTable/PageHeader";
import { SearchFilter } from "../../masterTable/SearchFilter";
import { AreYouSure } from "../../components/AreYouSure";
import { CategoriesForm } from "./CategoriesForm";
import type { ICategory, ICategoryResp } from "../../interface/category.interface";
import useFetchData from "../../services/query";
import { ENDPOINT } from "../../constant/endpoint";
import { useDeleteHandler } from "../../services/mutation";
import { exportToExcel } from "../../utils/exportToExcel";
import ShowCategories from "./ShowCategories";


export default function CategoriesPage() {
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [globalFilter, setGlobalFilter] = useState('');
    const [openAreYouSure, setOpenAreYouSure] = useState(false);
    const [openModal, setOpenModal] = useState(false);
    const [data, setData] = useState<ICategory | null>(null);
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(5);
    const [showCategory, setShowCategory] = useState(false);

    const { data: categories, isLoading: isLoadingCategories } = useFetchData<ICategoryResp>(ENDPOINT.category, `${ENDPOINT.category}?page=${pageIndex + 1}&limit=${pageSize}&search=${globalFilter}`);
    const columns = React.useMemo<ColumnDef<ICategory>[]>(
        () => [
            {
                accessorKey: 'image',
                header: 'IMAGE',
                cell: ({ row }) => (
                    <div className="flex items-center">
                        <img
                            src={row.original.logo}
                            alt={row.original.name}
                            className="w-12 h-12 object-cover rounded-md"
                        />
                    </div>
                )
            },
            {
                accessorKey: 'name',
                header: 'CATEGORY NAME',
            },
            {
                accessorKey: 'details',
                header: 'DETAILS',
                cell: ({ row }) => (
                    <p>{row.original.details?.substring(0, 40)}</p>
                )
            },

            {
                id: 'actions',
                header: 'ACTIONS',
                cell: ({ row }) => (
                    <TableAction
                        onEdit={() => {
                            setOpenModal(true);
                            setData(row.original);
                        }}
                        onShow={() => {
                            setData(row.original);
                            setShowCategory(true);
                        }}
                    />
                )
            },
        ],
        []
    );


    const selectedCount = Object.keys(rowSelection).length;
    const selectedIds = Object.keys(rowSelection);


    const deleteMutation = useDeleteHandler(ENDPOINT.category, ENDPOINT.category);
    const handleDelete = () => {
        try {
            deleteMutation.mutateAsync(selectedIds);
            setOpenAreYouSure(false)
        } catch (error) {
            console.log(error)
        }
    }

    const handleExport = () => {
        const tableData = categories?.data || [];
        const selectedRows = Object.keys(rowSelection).map(
            (index) => tableData[Number(index)]
        );
        const exportData = selectedRows.length > 0 ? selectedRows : tableData;
        const formatted = exportData.map((data) => ({
            "Category Name": data.name || "N/A",
            "Details": data.details || "N/A",
            "Status": data.isActive ? "Active" : "Inactive",
        }));
        exportToExcel(formatted, "category", "xlsx");
    };

    return (
        <div>
            <PageHeader

                title={"Categories"}
                onExport={handleExport}
                onDelete={() => setOpenAreYouSure(true)}
                onAdd={() => {
                    setOpenModal(true)
                    setData(null)
                }}
                selectedCount={selectedCount}
                btnText={"Add Category"}
            />
            <SearchFilter
                searchValue={globalFilter}
                onSearchChange={setGlobalFilter}
                onFilter={() => console.log('Filter')}
                onReset={() => setGlobalFilter('')}
                placeholder={"Search by category name..."}
            />
            <MasterTable2
                columns={columns}
                data={categories?.data || []}
                selectedCount={selectedCount}
                rowSelection={rowSelection}
                setRowSelection={setRowSelection}
                globalFilter={globalFilter}
                setGlobalFilter={setGlobalFilter}
                enableRowSelection={true}
                loading={isLoadingCategories}
                pageIndex={pageIndex}
                pageSize={pageSize}
                setPageIndex={setPageIndex}
                setPageSize={setPageSize}
                total={categories?.pagination?.total || 0}
            />

            <AreYouSure
                title="Delete Category"
                description="Are you sure you want to delete this category?"
                onConfirm={handleDelete}
                open={openAreYouSure}
                setOpen={setOpenAreYouSure}
            />

            <CategoriesForm
                open={openModal}
                setOpen={setOpenModal}
                title={data ? "Edit" : "Add"}
                data={data || null}
            />

            <ShowCategories
                open={showCategory}
                setOpen={setShowCategory}
                title={"Category Details"}
                data={data || null}
            />
        </div>
    );
}