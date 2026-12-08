import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import React, { useCallback, useState } from "react";
import { TableAction } from "../../components/TableAction";
import { MasterTable2 } from "../../masterTable/MasterTable2";
import { PageHeader } from "../../masterTable/PageHeader";
import { SearchFilter } from "../../masterTable/SearchFilter";
import type { IOrder, IOrderResp } from "../../interface/order.interface";
import useFetchData from "../../services/query";
import { ENDPOINT } from "../../constant/endpoint";
import { ShowOrder } from "./ShowOrders";
import { useMutationHandler } from "../../services/mutation";
import { DELIVERY_STATUSES } from "../../constant/constant";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { exportToExcel } from "../../utils/exportToExcel";


export default function OrdersPage() {
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [globalFilter, setGlobalFilter] = useState('');
    const [data, setData] = useState<IOrder | null>(null);
    const [openModal, setOpenModal] = useState(false);
    const [selectedId, setSelectedId] = useState('');
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(5);

    const queryClient = useQueryClient();
    const { data: orderData, isLoading } = useFetchData<IOrderResp>(ENDPOINT.order, `${ENDPOINT.order}?page=${pageIndex + 1}&limit=${pageSize}&search=${globalFilter}`);

    const mutation = useMutationHandler(`${ENDPOINT.order}/${selectedId}`, 'PATCH');


    const handleStatusChange = useCallback(
        (orderId: string, status: string) => {
            setSelectedId(orderId);
            mutation.mutate(
                { deliveryStatus: status },
                {
                    onSuccess: () => {
                        toast.success("Delivery status updated");
                        queryClient.invalidateQueries({ queryKey: [ENDPOINT.order] });
                    },
                    onError: (err) => {
                        console.error("Failed to update status", err);
                        toast.error("Failed to update status");
                    },
                }
            );
        },
        [mutation, queryClient]
    );

    const columns = React.useMemo<ColumnDef<IOrder>[]>(
        () => [
            {
                accessorKey: "orderId",
                header: "ORDER ID",
                cell: ({ row }) => row.original?.orderID
            },
            {
                accessorKey: 'customerName',
                header: 'CUSTOMER NAME',
                cell: ({ row }) => row.original?.user?.commonInfo?.personalInfo?.fullName || ''
            },
            {
                accessorKey: 'orderDate',
                header: 'ORDER DATE',
                cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString()
            },

            {
                accessorKey: 'quantity',
                header: 'QUANTITY',
                cell: ({ row }) => row.original.quantity
            },
            {
                accessorKey: 'mrpRate',
                header: 'MRP RATE',
                cell: ({ row }) => row.original.mrpRate
            },
            {
                accessorKey: 'totalAmount',
                header: 'TOTAL AMOUNT',
                cell: ({ row }) => row.original.mrpRate * row.original.quantity
            },
            {
                accessorKey: "status",
                header: "DELIVERY STATUS",
                cell: ({ row }) => {
                    const currentStatus = row.original.deliveryStatus;
                    const statusConfig = DELIVERY_STATUS_STYLES[currentStatus];

                    return (
                        <select
                            value={currentStatus}
                            onChange={(e) =>
                                handleStatusChange(row.original._id, e.target.value)
                            }
                            disabled={statusConfig?.disabled || mutation.isPending}
                            className={`
          px-3 py-1.5 rounded-full text-sm font-medium
          border outline-none transition-all
          ${statusConfig?.className}
          disabled:opacity-60 disabled:cursor-not-allowed
        `}
                        >
                            {DELIVERY_STATUSES.map((status) => (
                                <option key={status} value={status}>
                                    {DELIVERY_STATUS_STYLES[status]?.label ?? status}
                                </option>
                            ))}
                        </select>
                    );
                },
            },

            {
                accessorKey: 'paymentStatus',
                header: 'PAYMENT STATUS',
                cell: ({ row }) => row.original.paymentStatus || "N/A"
            },
            {
                accessorKey: 'paymentMethod',
                header: 'PAYMENT METHOD',
                cell: ({ row }) => row.original.paymentMethod || "COD"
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
        [handleStatusChange]
    );


    const DELIVERY_STATUS_STYLES: Record<
        string,
        { label: string; className: string; disabled?: boolean }
    > = {
        PENDING: {
            label: "Pending",
            className: "bg-yellow-100 text-yellow-800 border-yellow-300",
        },
        CONFIRMED: {
            label: "Confirmed",
            className: "bg-blue-100 text-blue-800 border-blue-300",
        },
        SHIPPED: {
            label: "Shipped",
            className: "bg-indigo-100 text-indigo-800 border-indigo-300",
        },
        DELIVERED: {
            label: "Delivered",
            className: "bg-green-100 text-green-800 border-green-300",
            disabled: true,
        },
        CANCELLED: {
            label: "Cancelled",
            className: "bg-red-100 text-red-800 border-red-300",
            disabled: true,
        },
    };

    const handleExport = () => {
        const tableData = orderData?.data || [];
        const selectedRows = Object.keys(rowSelection).map(
            (index) => tableData[Number(index)]
        );
        const exportData = selectedRows.length > 0 ? selectedRows : tableData;
        const formatted = exportData?.map((data) => ({
            "Customer Name": data?.user?.commonInfo?.personalInfo?.fullName || "N/A",
            "Order Date": new Date(data.createdAt).toLocaleDateString(),
            "Quantity": data.quantity || "N/A",
            "MRP Rate": data.mrpRate || "N/A",
            "Total Amount": data.mrpRate * data.quantity || "N/A",
            "Delivery Status": data.deliveryStatus || "N/A",
            "Payment Status": data.paymentStatus || "N/A",
            "Payment Method": data.paymentMethod || "N/A",
            "Status": data.isActive ? "Active" : "Inactive",
        }));
        exportToExcel(formatted, "category", "xlsx");
    };


    return (
        <div>
            <PageHeader
                title={"Orders"}
                onExport={handleExport}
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
                data={orderData?.data || []}
                rowSelection={rowSelection}
                setRowSelection={setRowSelection}
                globalFilter={globalFilter}
                setGlobalFilter={setGlobalFilter}
                enableRowSelection={true}
                loading={isLoading}
                pageSize={pageSize}
                setPageIndex={setPageIndex}
                setPageSize={setPageSize}
                total={orderData?.pagination?.total || 0}
            />
            <ShowOrder
                open={openModal}
                setOpen={setOpenModal}
                data={data}
                title="Order Details"
            />
        </div>
    );
}
