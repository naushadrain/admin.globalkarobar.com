import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import React, { useState } from "react";
import { AreYouSure } from "../../components/AreYouSure";
import { TableAction } from "../../components/TableAction";
import { ENDPOINT } from "../../constant/endpoint";
import type { IAssignedCoupon, IAssignedCouponResp, ICoupon } from "../../interface/global.interface";
import { MasterTable2 } from "../../masterTable/MasterTable2";
import { PageHeader } from "../../masterTable/PageHeader";
import { SearchFilter } from "../../masterTable/SearchFilter";
import { useDeleteHandler } from "../../services/mutation";
import useFetchData from "../../services/query";
import { exportToExcel } from "../../utils/exportToExcel";
import { AssignCouponForm } from "./AssignCouponForm";


const getCoupon = (row: IAssignedCoupon) => (typeof row.coupon === "string" ? null : row.coupon as ICoupon);
const getUser = (row: IAssignedCoupon) => (typeof row.user === "string" ? null : row.user);
const getUserName = (row: IAssignedCoupon) => {
    const user = getUser(row);
    return user?.name || user?.commonInfo?.personalInfo?.fullName || '-';
};
const formatDate = (value?: string) => (value ? value.slice(0, 10) : '-');

export default function AssignCouponPage() {
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [globalFilter, setGlobalFilter] = useState('');
    const [openAreYouSure, setOpenAreYouSure] = useState(false);
    const [openModal, setOpenModal] = useState(false);
    const [data, setData] = useState<IAssignedCoupon | null>(null);
    const [deleteIds, setDeleteIds] = useState<string[]>([]);
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(20);

    const { data: assignedCoupons, isLoading } = useFetchData<IAssignedCouponResp>(ENDPOINT.couponsList, `${ENDPOINT.couponsList}?page=${pageIndex + 1}&limit=${pageSize}&search=${globalFilter}`);

    const columns = React.useMemo<ColumnDef<IAssignedCoupon>[]>(
        () => [
            {
                id: 'code',
                header: 'COUPON CODE',
                cell: ({ row }) => getCoupon(row.original)?.code || '-',
            },
            {
                id: 'discountValue',
                header: 'DISCOUNT',
                cell: ({ row }) => {
                    const coupon = getCoupon(row.original);
                    return coupon?.discountValue != null ? `${coupon.discountValue}%` : '-';
                },
            },
            {
                id: 'userName',
                header: 'USER',
                cell: ({ row }) => getUserName(row.original),
            },
            {
                id: 'userEmail',
                header: 'EMAIL',
                cell: ({ row }) => getUser(row.original)?.email || '-',
            },
            {
                id: 'date',
                header: 'DATE',
                cell: ({ row }) => formatDate(row.original.date),
            },
            {
                accessorKey: 'txdId',
                header: 'TRANSACTION ID',
                cell: ({ row }) => row.original.txdId || '-',
            },
            {
                id: 'usage',
                header: 'USED / MAX',
                cell: ({ row }) => `${row.original.usagesCount ?? 0} / ${row.original.maxUsage ?? 0}`,
            },
            {
                accessorKey: 'isActive',
                header: 'STATUS',
                cell: ({ row }) => (
                    <div className="flex items-center justify-center">
                        <span className={`rounded-full border px-2 py-0.5 text-xs ${row.original.isActive
                            ? "bg-green-100 text-green-800 border-green-300"
                            : "bg-red-100 text-red-800 border-red-300"}`}>
                            {row.original.isActive ? 'Active' : 'Inactive'}
                        </span>
                    </div>
                )
            },
            {
                id: 'actions',
                header: 'ACTIONS',
                cell: ({ row }) => (
                    <TableAction
                        onEdit={() => {
                            setData(row.original);
                            setOpenModal(true);
                        }}
                        onDelete={() => {
                            setDeleteIds([row.original._id]);
                            setOpenAreYouSure(true);
                        }}
                    />
                )
            },
        ],
        []
    );

    const selectedIds = Object.keys(rowSelection);
    const selectedCount = selectedIds.length;

    const deleteMutation = useDeleteHandler(ENDPOINT.couponsList, ENDPOINT.couponsList);
    const handleDelete = async () => {
        try {
            await deleteMutation.mutateAsync(deleteIds);
            setRowSelection({});
        } catch (error) {
            console.log(error);
        } finally {
            setOpenAreYouSure(false);
        }
    };

    const handleExport = () => {
        const rows = (assignedCoupons?.data || []).map(row => ({
            "Coupon Code": getCoupon(row)?.code || '',
            "Discount (%)": getCoupon(row)?.discountValue ?? '',
            "User": getUserName(row),
            "Email": getUser(row)?.email || '',
            "Date": formatDate(row.date),
            "Transaction ID": row.txdId || '',
            "Used": row.usagesCount ?? 0,
            "Max Uses": row.maxUsage ?? 0,
            "Status": row.isActive ? 'Active' : 'Inactive',
        }));
        exportToExcel(rows, "assigned-coupons");
    };

    return (
        <div>
            <PageHeader
                title={"Assign Coupon"}
                onExport={handleExport}
                onDelete={() => {
                    setDeleteIds(selectedIds);
                    setOpenAreYouSure(true);
                }}
                onAdd={() => {
                    setData(null);
                    setOpenModal(true);
                }}
                selectedCount={selectedCount}
                btnText={"Assign Coupon"}
            />
            <SearchFilter
                searchValue={globalFilter}
                onSearchChange={(value) => {
                    setGlobalFilter(value);
                    setPageIndex(0);
                }}
                onFilter={() => { }}
                onReset={() => setGlobalFilter('')}
                placeholder={"Search..."}
            />
            <MasterTable2
                columns={columns}
                data={assignedCoupons?.data || []}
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
                total={assignedCoupons?.pagination?.total || 0}
            />

            <AreYouSure
                title="Delete Confirmation"
                description={`Are you sure you want to delete ${deleteIds.length > 1 ? `these ${deleteIds.length} assigned coupons` : 'this assigned coupon'}?`}
                onConfirm={handleDelete}
                open={openAreYouSure}
                setOpen={setOpenAreYouSure}
            />

            <AssignCouponForm
                open={openModal}
                setOpen={setOpenModal}
                title={data ? "Edit" : "Add"}
                data={data}
            />
        </div>
    );
}
