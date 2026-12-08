


import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import React, { useState } from "react";
import { AreYouSure } from "../../components/AreYouSure";
import { TableAction } from "../../components/TableAction";
import { ENDPOINT } from "../../constant/endpoint";
import { MasterTable2 } from "../../masterTable/MasterTable2";
import { PageHeader } from "../../masterTable/PageHeader";
import { SearchFilter } from "../../masterTable/SearchFilter";
import { useDeleteHandler } from "../../services/mutation";
import useFetchData from "../../services/query";
import type { ICommonResponse, ICoupon } from "../../interface/global.interface";
import { CouponForm } from "./CouponForm";


export default function CouponManagementPage() {
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [globalFilter, setGlobalFilter] = useState('');
    const [openAreYouSure, setOpenAreYouSure] = useState(false);
    const [openModal, setOpenModal] = useState(false);
    const [data, setData] = useState<ICoupon | null>(null);
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(5);

    const { data: coupons, isLoading: isLoading } = useFetchData<ICommonResponse<ICoupon[]>>(ENDPOINT.coupon, `${ENDPOINT.coupon}?page=${pageIndex + 1}&limit=${pageSize}&search=${globalFilter}`);
    const columns = React.useMemo<ColumnDef<ICoupon>[]>(
        () => [
            {
                accessorKey: 'code',
                header: 'CODE',
            },
            {
                accessorKey: 'discountValue',
                header: 'DISCOUNT VALUE',
            },
            {
                accessorKey: 'minimumPurchase',
                header: 'MINIMUM PURCHASE',
            },
            // {
            //     accessorKey: 'maxDiscountAmount',
            //     header: 'MAXIMUM DISCOUNT',
            // },
            {
                accessorKey: 'startDate',
                header: 'START DATE',
            },
            {
                accessorKey: 'endDate',
                header: 'END DATE',
            },
            {
                accessorKey: 'maxUsage',
                header: 'MAX USES',
            },
            {
                accessorKey: 'maxUsagePerUser',
                header: 'MAX USES PER USER',
            },
            {
                accessorKey: 'isActive',
                header: 'STATUS',
                cell: ({ row }) => (
                    <div className="flex items-center justify-center">
                        {row.original.isActive ? 'Active' : 'Inactive'}
                    </div>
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
                    />
                )
            },
        ],
        []
    );


    const selectedCount = Object.keys(rowSelection).length;
    const selectedIds = Object.keys(rowSelection);


    const deleteMutation = useDeleteHandler(ENDPOINT.coupon, ENDPOINT.coupon);
    const handleDelete = () => {
        try {
            deleteMutation.mutateAsync(selectedIds);
            setOpenAreYouSure(false)
        } catch (error) {
            console.log(error)
        }
    }

    const handleExport = () => {
    };

    return (
        <div>
            <PageHeader

                title={"Coupon Management"}
                onExport={handleExport}
                onDelete={() => setOpenAreYouSure(true)}
                onAdd={() => {
                    setOpenModal(true)
                    setData(null)
                }}
                selectedCount={selectedCount}
                btnText={"Add Coupon"}
            />
            <SearchFilter
                searchValue={globalFilter}
                onSearchChange={setGlobalFilter}
                onFilter={() => console.log('Filter')}
                onReset={() => setGlobalFilter('')}
                placeholder={"Search by coupon code..."}
            />
            <MasterTable2
                columns={columns}
                data={coupons?.data || []}
                selectedCount={selectedCount}
                rowSelection={rowSelection}
                setRowSelection={setRowSelection}
                globalFilter={globalFilter}
                setGlobalFilter={setGlobalFilter}
                enableRowSelection={true}
                loading={isLoading}
                pageIndex={pageIndex}
                pageSize={pageSize}
                setPageIndex={setPageIndex}
                setPageSize={setPageSize}
                total={0}
            />

            <AreYouSure
                title="Delete Confirmation"
                description="Are you sure you want to delete this coupon?"
                onConfirm={handleDelete}
                open={openAreYouSure}
                setOpen={setOpenAreYouSure}
            />

            <CouponForm
                open={openModal}
                setOpen={setOpenModal}
                title={data ? "Edit" : "Add"}
                data={data || null}
            />
        </div>
    );
}
