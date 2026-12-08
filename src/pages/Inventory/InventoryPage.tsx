

import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import React, { useState } from "react";
import { TableAction } from "../../components/TableAction";
import { MasterTable2 } from "../../masterTable/MasterTable2";
import { PageHeader } from "../../masterTable/PageHeader";
import { SearchFilter } from "../../masterTable/SearchFilter";
import { AreYouSure } from "../../components/AreYouSure";
import useFetchData from "../../services/query";
import type { IInventory, IInventoryResp } from "../../interface/inventory.interface";
import { ENDPOINT } from "../../constant/endpoint";
import { useDeleteHandler } from "../../services/mutation";
import { InventoryForm } from "./InventoryForm";
import { ShowInventory } from "./ShowInventory";



export default function InventoryPage() {
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [globalFilter, setGlobalFilter] = useState('');
    const [openAreYouSure, setOpenAreYouSure] = useState(false);
    const [openModal, setOpenModal] = useState(false);
    const [showOpenModal, setShowOpenModal] = useState(false);
    const [data, setData] = useState<IInventory | null>(null);
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(5);
    const { data: inventoryData, isLoading: isLoadingInventory } = useFetchData<IInventoryResp>(ENDPOINT.inventory, `${ENDPOINT.inventory}?page=${pageIndex + 1}&limit=${pageSize}&search=${globalFilter}`);


    const columns = React.useMemo<ColumnDef<IInventory>[]>(
        () => [
            {
                accessorKey: 'product',
                header: 'PRODUCT NAME',
                cell: ({ row }) => row.original.product.productName
            },
            {
                accessorKey: "mrpRate",
                header: "MRP RATE",
            },
            {
                accessorKey: "date",
                header: "DATE",
                cell: ({ row }) => row.original.date
            },
            {
                accessorKey: "quantity",
                header: "QUANTITY",
            },
            {
                accessorKey: "reservedQuantity",
                header: "RESERVED QUANTITY",
            },

            {
                accessorKey: "status",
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
                        onShow={() => {
                            setShowOpenModal(true);
                            setData(row.original);
                        }}
                    />
                )
            },

        ],
        []
    );


    const selectedCount = Object.keys(rowSelection).length;
    const selectedIds = Object.keys(rowSelection);

    const deleteMutation = useDeleteHandler(`${ENDPOINT.inventory}`, ENDPOINT.inventory)

    const handleDelete = async () => {
        try {
            await deleteMutation.mutateAsync(selectedIds);
            setOpenAreYouSure(false)
        } catch (error) {
            console.log(error)
        }
    }
    return (
        <div>
            <PageHeader
                title={"Inventory"}
                onDelete={() => setOpenAreYouSure(true)}
                onAdd={() => {
                    setOpenModal(true)
                    setData(null)
                }}
                selectedCount={selectedCount}
                btnText={"Add Inventory"}

            />
            <SearchFilter
                searchValue={globalFilter}
                onSearchChange={setGlobalFilter}
                onFilter={() => console.log('Filter')}
                onReset={() => setGlobalFilter('')}
                placeholder={"Search by  name..."}
            />
            <MasterTable2
                columns={columns}
                data={inventoryData?.inventory || []}
                selectedCount={selectedCount}
                rowSelection={rowSelection}
                setRowSelection={setRowSelection}
                globalFilter={globalFilter}
                setGlobalFilter={setGlobalFilter}
                enableRowSelection={true}
                loading={isLoadingInventory}
                pageIndex={pageIndex}
                pageSize={pageSize}
                setPageIndex={setPageIndex}
                setPageSize={setPageSize}
                total={inventoryData?.pagination?.total || 0}
            />

            <InventoryForm
                open={openModal}
                setOpen={setOpenModal}
                data={data}
                title={data ? "Edit" : "Add"}
            />

            <AreYouSure
                title="Delete Inventory"
                description="Are you sure you want to delete this Inventory?"
                onConfirm={handleDelete}
                open={openAreYouSure}
                setOpen={setOpenAreYouSure}
            />

            <ShowInventory
                data={data}
                open={showOpenModal}
                setOpen={setShowOpenModal}
                title="Inventory Details"
            />
        </div>
    );
}
