import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import React, { useState } from "react";
import type { IBrand, IBrandResponse } from "../../interface/brand.interface";
import useFetchData from "../../services/query";
import { ENDPOINT } from "../../constant/endpoint";
import { TableAction } from "../../components/TableAction";
import { PageHeader } from "../../masterTable/PageHeader";
import { SearchFilter } from "../../masterTable/SearchFilter";
import { MasterTable2 } from "../../masterTable/MasterTable2";
import { AreYouSure } from "../../components/AreYouSure";
import { BrandForm } from "./BrandForm";
import { useDeleteHandler } from "../../services/mutation";
import { exportToExcel } from "../../utils/exportToExcel";



export default function BrandPageIndex() {
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [globalFilter, setGlobalFilter] = useState("");
    const [openModal, setOpenModal] = useState(false);
    const [openAreYouSure, setOpenAreYouSure] = useState(false);
    const [data, setData] = useState<IBrand | null>(null);
    const [dltId, setDltId] = useState('');
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(5);

    const { data: brands, isLoading: isLoadingBrands } = useFetchData<IBrandResponse>(ENDPOINT.brand, `${ENDPOINT.brand}?page=${pageIndex + 1}&limit=${pageSize}&search=${globalFilter}`);

    const columns = React.useMemo<ColumnDef<IBrand>[]>(
        () => [
            {
                accessorKey: "image",
                header: "IMAGE",
                cell: ({ row }) => (
                    <div className="flex items-center">
                        <img
                            src={row.original.logo}
                            alt={row.original.name}
                            className="w-12 h-12 object-cover rounded-md"
                        />
                    </div>
                ),
            },
            {
                accessorKey: "name",
                header: "BRAND NAME",
            },
            {
                accessorKey: "isActive",
                header: "STATUS",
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
                        onDelete={() => {
                            setOpenAreYouSure(true)
                            setDltId(row.original._id)
                        }}
                    />
                )
            },
        ],
        []
    );

    const selectedCount = Object.keys(rowSelection).length;
    const selectedIds = Object.keys(rowSelection);

    const deleteMutation = useDeleteHandler(`${ENDPOINT.brand}`, ENDPOINT.brand)
    const handleDelete = async () => {
        try {
            await deleteMutation.mutateAsync(
                dltId ? [dltId] : selectedIds
            );

            setOpenAreYouSure(false)
        } catch (error) {
            console.log(error)
        }
    }

    const handleExport = () => {
        const tableData = brands?.brands || [];
        const selectedRows = Object.keys(rowSelection).map(
            (index) => tableData[Number(index)]
        );
        const exportData = selectedRows.length > 0 ? selectedRows : tableData;
        const formatted = exportData.map((brand) => ({
            "Brand Name": brand.name,
            "Status": brand.isActive ? "Active" : "Inactive",
        }));
        exportToExcel(formatted, "brands", "xlsx");
    };

    return (
        <div>
            <PageHeader
                title={"Brand"}
                onExport={handleExport}
                onDelete={() => setOpenAreYouSure(true)}
                onAdd={() => {
                    setOpenModal(true)
                    setData(null)
                }}
                selectedCount={selectedCount}
                btnText={"Add Brand"}
            />
            <SearchFilter
                searchValue={globalFilter}
                onSearchChange={setGlobalFilter}
                onFilter={() => console.log('Filter')}
                onReset={() => setGlobalFilter('')}
                placeholder={"Search by brand name..."}
            />
            <MasterTable2
                columns={columns}
                data={brands?.brands || []}
                selectedCount={selectedCount}
                rowSelection={rowSelection}
                setRowSelection={setRowSelection}
                globalFilter={globalFilter}
                setGlobalFilter={setGlobalFilter}
                enableRowSelection={true}
                loading={isLoadingBrands}
                pageIndex={pageIndex}
                pageSize={pageSize}
                setPageIndex={setPageIndex}
                setPageSize={setPageSize}
                total={brands?.pagination?.total || 0}
            />

            <AreYouSure
                title="Delete Brand"
                description="Are you sure you want to delete this Brand?"
                onConfirm={handleDelete}
                open={openAreYouSure}
                setOpen={setOpenAreYouSure}
            />

            <BrandForm
                open={openModal}
                setOpen={setOpenModal}
                title={data ? "Edit" : "Add"}
                data={data || null}
            />

        </div>
    )
}