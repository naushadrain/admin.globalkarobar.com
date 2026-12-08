import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import React, { useCallback, useState } from "react";
import { AreYouSure } from "../../components/AreYouSure";
import { TableAction } from "../../components/TableAction";
import { ENDPOINT } from "../../constant/endpoint";
import type { IBank, IBankResponse } from "../../interface/bank.interface";
import { MasterTable2 } from "../../masterTable/MasterTable2";
import { PageHeader } from "../../masterTable/PageHeader";
import { SearchFilter } from "../../masterTable/SearchFilter";
import { useDeleteHandler } from "../../services/mutation";
import useFetchData from "../../services/query";
import { BankForm } from "./BankForm";
import { deactivateOtherBanks } from "./deactivateOtherBanks";
import toast from "react-hot-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../services/request";



export default function BankPageIndex() {
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [globalFilter, setGlobalFilter] = useState("");
    const [openModal, setOpenModal] = useState(false);
    const [openAreYouSure, setOpenAreYouSure] = useState(false);
    const [data, setData] = useState<IBank | null>(null);
    const [dltId, setDltId] = useState('');
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(5);

    const { data: bankData, isLoading: isLoading } = useFetchData<IBankResponse>(ENDPOINT.bank, `${ENDPOINT.bank}?page=${pageIndex + 1}&limit=${pageSize}&search=${globalFilter}`);

    const queryClient = useQueryClient();

    // Only one bank can be active: activating a bank deactivates every other active bank
    const statusMutation = useMutation({
        mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
            await apiClient.patch(`${ENDPOINT.bank}/${id}`, { isActive });
            if (isActive) await deactivateOtherBanks(id);
        },
        onSuccess: () => {
            toast.success("Bank status updated");
        },
        onError: (err: any) => {
            console.error("Failed to update status", err);
            toast.error(err?.response?.data?.message || "Failed to update status");
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: [ENDPOINT.bank] });
        },
    });
    const { mutate: updateStatus, isPending: isStatusUpdating } = statusMutation;

    const handleStatusChange = useCallback(
        (bankId: string, status: boolean) => updateStatus({ id: bankId, isActive: status }),
        [updateStatus]
    );


    const IS_ACTIVE_STATUS = useCallback(
        (isActive: boolean) =>
            isActive ? "bg-green-100 text-green-800 border-green-300" : "bg-red-100 text-red-800 border-red-300",
        []
    );
    const columns = React.useMemo<ColumnDef<IBank>[]>(
        () => [
            {
                accessorKey: "image",
                header: "IMAGE",
                cell: ({ row }) => (
                    <div className="flex items-center justify-center">
                        <img
                            src={row.original.bankQR}
                            alt={row.original.bankName}
                            className="w-12 h-12 object-cover rounded-md"
                        />
                    </div>
                ),
            },
            {
                accessorKey: "bankName",
                header: "BANK NAME",
            },
            {
                accessorKey: "bankBranch",
                header: "BANK BRANCH",
            },
            {
                accessorKey: "accountHolderName",
                header: "ACCOUNT HOLDER NAME",
            },
            {
                accessorKey: "accountNumber",
                header: "ACCOUNT NUMBER",
            },
            {
                accessorKey: "registeredNumber",
                header: "REGISTERED NUMBER",
            },
            {
                accessorKey: "isActive",
                header: "STATUS",
                cell: ({ row }) => {
                    const currentStatus = row.original.isActive;
                    const statusClass = IS_ACTIVE_STATUS(currentStatus);

                    return (
                        <select
                            value={String(currentStatus)}
                            onChange={(e) =>
                                handleStatusChange(row.original._id, e.target.value === "true")
                            }
                            disabled={isStatusUpdating}
                            className={`px-3 py-1.5 rounded-full text-sm font-medium border outline-none ${statusClass} disabled:opacity-60 disabled:cursor-not-allowed`}
                        >
                            <option value="true">Active</option>
                            <option value="false">Inactive</option>
                        </select>

                    );
                },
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
        [handleStatusChange, IS_ACTIVE_STATUS, isStatusUpdating]
    );

    const selectedCount = Object.keys(rowSelection).length;
    const selectedIds = Object.keys(rowSelection);

    const deleteMutation = useDeleteHandler(`${ENDPOINT.bank}`, ENDPOINT.bank)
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


    return (
        <div>
            <PageHeader
                title={"Bank"}
                onDelete={() => setOpenAreYouSure(true)}
                onAdd={() => {
                    setOpenModal(true)
                    setData(null)
                }}
                selectedCount={selectedCount}
                btnText={"Add Bank"}
            />
            <SearchFilter
                searchValue={globalFilter}
                onSearchChange={setGlobalFilter}
                onFilter={() => console.log('Filter')}
                onReset={() => setGlobalFilter('')}
                placeholder={"Search by bank name..."}
            />
            <MasterTable2
                columns={columns}
                data={bankData?.banks || []}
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
                total={bankData?.pagination?.total || 0}
            />

            <AreYouSure
                title="Delete Bank"
                description="Are you sure you want to delete this Bank?"
                onConfirm={handleDelete}
                open={openAreYouSure}
                setOpen={setOpenAreYouSure}
            />

            <BankForm
                open={openModal}
                setOpen={setOpenModal}
                title={data ? "Edit" : "Add"}
                data={data || null}
            />

        </div>
    )
}