import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import React, { useCallback, useState } from "react";
import toast from "react-hot-toast";
import { TableAction } from "../../components/TableAction";
import { MasterTable2 } from "../../masterTable/MasterTable2";
import { PageHeader } from "../../masterTable/PageHeader";
import { SearchFilter } from "../../masterTable/SearchFilter";
import type { ITransaction, ITransactionResp } from "../../interface/transaction.interface";
import useFetchData from "../../services/query";
import { ENDPOINT } from "../../constant/endpoint";
import { ShowTransaction } from "./ShowTransaction";
import { exportToExcel } from "../../utils/exportToExcel";
import { DELIVERY_STATUSES } from "../../constant/constant";
import apiClient from "../../services/request";

const DELIVERY_STATUS_STYLES: Record<string, { label: string; className: string; disabled?: boolean }> = {
    PENDING: { label: "Pending", className: "bg-yellow-100 text-yellow-800 border-yellow-300" },
    CONFIRMED: { label: "Confirmed", className: "bg-blue-100 text-blue-800 border-blue-300" },
    SHIPPED: { label: "Shipped", className: "bg-indigo-100 text-indigo-800 border-indigo-300" },
    DELIVERED: { label: "Delivered", className: "bg-green-100 text-green-800 border-green-300", disabled: true },
    CANCELLED: { label: "Cancelled", className: "bg-red-100 text-red-800 border-red-300", disabled: true },
    RETURNED: { label: "Returned", className: "bg-gray-100 text-gray-800 border-gray-300" },
};

const PAYMENT_STATUS_STYLES: Record<string, { label: string; className: string }> = {
    PENDING: { label: "Pending", className: "bg-yellow-100 text-yellow-800 border-yellow-300" },
    PAID: { label: "Paid", className: "bg-green-100 text-green-800 border-green-300" },
    FAILED: { label: "Failed", className: "bg-red-100 text-red-800 border-red-300" },
};

function StatusBadge({ status, styles }: { status: string; styles: Record<string, { label: string; className: string }> }) {
    const config = styles[status];
    return (
        <span
            className={`px-3 py-1.5 rounded-full text-sm font-medium border ${config?.className || "bg-gray-100 text-gray-800 border-gray-300"
                }`}
        >
            {config?.label ?? status ?? "N/A"}
        </span>
    );
}

export default function TransactionsPage() {
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [globalFilter, setGlobalFilter] = useState('');
    const [data, setData] = useState<ITransaction | null>(null);
    const [openModal, setOpenModal] = useState(false);
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(5);

    const { data: transactionData, isLoading } = useFetchData<ITransactionResp>(
        ENDPOINT.transactions,
        `${ENDPOINT.transactions}?page=${pageIndex + 1}&limit=${pageSize}&search=${globalFilter}`
    );

    const queryClient = useQueryClient();

    // The id is passed with each call so the PATCH always targets the row that was changed
    const statusMutation = useMutation({
        mutationFn: ({ id, deliveryStatus }: { id: string; deliveryStatus: string }) =>
            apiClient.patch(`${ENDPOINT.transactions}/${id}`, { deliveryStatus }),
        onSuccess: () => {
            toast.success("Delivery status updated");
            queryClient.invalidateQueries({ queryKey: [ENDPOINT.transactions] });
        },
        onError: (err: any) => {
            console.error("Failed to update status", err);
            toast.error(err?.response?.data?.message || "Failed to update status");
        },
    });
    const { mutate: updateStatus, isPending: isStatusUpdating } = statusMutation;

    const handleStatusChange = useCallback(
        (transactionId: string, status: string) => updateStatus({ id: transactionId, deliveryStatus: status }),
        [updateStatus]
    );

    const columns = React.useMemo<ColumnDef<ITransaction>[]>(
        () => [
            {
                accessorKey: "predefinedBillNo",
                header: "BILL NO",
                cell: ({ row }) => row.original?.predefinedBillNo
            },
            {
                accessorKey: 'date',
                header: 'DATE',
                cell: ({ row }) => row.original?.date || new Date(row.original.createdAt).toLocaleDateString()
            },
            {
                accessorKey: 'category',
                header: 'CATEGORY',
                cell: ({ row }) => row.original.category
            },
            {
                accessorKey: 'totalAmount',
                header: 'TOTAL AMOUNT',
                cell: ({ row }) => row.original.totalAmount
            },
            {
                accessorKey: 'payableAmount',
                header: 'PAYABLE AMOUNT',
                cell: ({ row }) => row.original.payableAmount
            },
            {
                accessorKey: "paymentStatus",
                header: "PAYMENT STATUS",
                cell: ({ row }) => <StatusBadge status={row.original.paymentStatus} styles={PAYMENT_STATUS_STYLES} />
            },
            {
                accessorKey: 'paymentMethod',
                header: 'PAYMENT METHOD',
                cell: ({ row }) => row.original.paymentMethod || "COD"
            },
            {
                accessorKey: "deliveryStatus",
                header: "DELIVERY STATUS",
                cell: ({ row }) => {
                    const currentStatus = row.original.deliveryStatus;
                    const statusConfig = DELIVERY_STATUS_STYLES[currentStatus];
                    // Keep the current value selectable even if it is not in DELIVERY_STATUSES (e.g. CONFIRMED)
                    const options = currentStatus && !DELIVERY_STATUSES.includes(currentStatus)
                        ? [currentStatus, ...DELIVERY_STATUSES]
                        : DELIVERY_STATUSES;

                    return (
                        <select
                            value={currentStatus}
                            onChange={(e) => handleStatusChange(row.original._id, e.target.value)}
                            disabled={statusConfig?.disabled || isStatusUpdating}
                            className={`
          px-3 py-1.5 rounded-full text-sm font-medium
          border outline-none transition-all
          ${statusConfig?.className || "bg-gray-100 text-gray-800 border-gray-300"}
          disabled:opacity-60 disabled:cursor-not-allowed
        `}
                        >
                            {options.map((status) => (
                                <option key={status} value={status}>
                                    {DELIVERY_STATUS_STYLES[status]?.label ?? status}
                                </option>
                            ))}
                        </select>
                    );
                },
            },
            {
                id: 'actions',
                header: 'ACTIONS',
                cell: ({ row }) => (
                    <TableAction
                        onShow={() => {
                            setOpenModal(true);
                            setData(row.original);
                        }}
                    />
                )
            },
        ],
        [handleStatusChange, isStatusUpdating]
    );

    const handleExport = () => {
        const tableData = transactionData?.invoices || [];
        const selectedRows = Object.keys(rowSelection).map(
            (index) => tableData[Number(index)]
        );
        const exportData = selectedRows.length > 0 ? selectedRows : tableData;
        const formatted = exportData?.map((item) => ({
            "Bill No": item.predefinedBillNo || "N/A",
            "Date": item.date || new Date(item.createdAt).toLocaleDateString(),
            "Category": item.category || "N/A",
            "Total Amount": item.totalAmount ?? "N/A",
            "Discount": item.discount ?? "N/A",
            "Tax": item.tax ?? "N/A",
            "Payable Amount": item.payableAmount ?? "N/A",
            "Payment Status": item.paymentStatus || "N/A",
            "Payment Method": item.paymentMethod || "N/A",
            "Delivery Status": item.deliveryStatus || "N/A",
        }));
        exportToExcel(formatted, "transactions", "xlsx");
    };

    return (
        <div>
            <PageHeader
                title={"Transactions"}
                onExport={handleExport}
            />
            <SearchFilter
                searchValue={globalFilter}
                onSearchChange={setGlobalFilter}
                onFilter={() => console.log('Filter')}
                onReset={() => setGlobalFilter('')}
                placeholder={"Search by bill no..."}
            />
            <MasterTable2
                columns={columns}
                data={transactionData?.invoices || []}
                rowSelection={rowSelection}
                setRowSelection={setRowSelection}
                globalFilter={globalFilter}
                setGlobalFilter={setGlobalFilter}
                enableRowSelection={true}
                loading={isLoading}
                pageSize={pageSize}
                setPageIndex={setPageIndex}
                setPageSize={setPageSize}
                total={transactionData?.pagination?.total || 0}
            />
            <ShowTransaction
                open={openModal}
                setOpen={setOpenModal}
                data={data}
                title="Transaction Details"
            />
        </div>
    );
}
