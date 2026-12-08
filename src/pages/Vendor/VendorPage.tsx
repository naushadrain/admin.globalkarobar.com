

import { useQueryClient } from "@tanstack/react-query";
import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import React, { useCallback, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { AreYouSure } from "../../components/AreYouSure";
import { TableAction } from "../../components/TableAction";
import { USER_ROLE } from "../../constant/constant";
import { ENDPOINT } from "../../constant/endpoint";
import type { IUser, IUserResp } from "../../interface/user.interface";
import { MasterTable2 } from "../../masterTable/MasterTable2";
import { PageHeader } from "../../masterTable/PageHeader";
import { SearchFilter } from "../../masterTable/SearchFilter";
import { useDeleteHandler, useMutationHandler } from "../../services/mutation";
import useFetchData from "../../services/query";




export default function VendorPage() {
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [globalFilter, setGlobalFilter] = useState('');
    const [openAreYouSure, setOpenAreYouSure] = useState(false);
    const [statusTab, setStatusTab] = useState<"active" | "inactive">("active");
    const [selectedId, setSelectedId] = useState('');
    const [pageIndex, setPageIndex] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    const navigate = useNavigate();

    const isActive = statusTab === "active";
    const queryClient = useQueryClient();

    const { data: vendors, isLoading: isLoadingVendors } =
        useFetchData<IUserResp>(
            ENDPOINT.users,
            `${ENDPOINT.users}?page=${pageIndex === 0 ? 1 : pageIndex}&limit=${pageSize}&search=${globalFilter}&role=${USER_ROLE.WHOLESALER}&isActive=${isActive}`
        );

    const mutation = useMutationHandler(`${ENDPOINT.users}/${selectedId}`, 'PATCH');


    const handleStatusChange = useCallback(
        (userId: string, status: boolean) => {
            setSelectedId(userId);
            mutation.mutate(
                { isActive: status },
                {
                    onSuccess: () => {
                        toast.success("User status updated");
                        queryClient.invalidateQueries({ queryKey: [ENDPOINT.users] });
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


    const IS_ACTIVE_STATUS = useCallback(
        (isActive: boolean) =>
            isActive ? "bg-green-100 text-green-800 border-green-300" : "bg-red-100 text-red-800 border-red-300",
        []
    );
    const columns = React.useMemo<ColumnDef<IUser>[]>(
        () => [
            {
                accessorKey: "email",
                header: "EMAIL",
            },
            {
                accessorKey: "phone",
                header: "PHONE",
            },
            {
                accessorKey: "role",
                header: "ROLE",
            },
            {
                accessorKey: "commonInfo.personalInfo.fullName",
                header: "FULL NAME",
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
                            className={`px-3 py-1.5 rounded-full text-sm font-medium border outline-none ${statusClass}`}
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
                            navigate(`/vendor/form/${row.original._id}`);
                        }}
                        onShow={() => {
                            navigate(`/vendor/${row.original._id}`);
                        }}
                    />
                )
            },

        ],
        [navigate, handleStatusChange, IS_ACTIVE_STATUS]
    );


    const selectedCount = Object.keys(rowSelection).length;
    const selectedIds = Object.keys(rowSelection);
    const deleteMutation = useDeleteHandler(ENDPOINT.users, ENDPOINT.users);

    const handleDelete = () => {
        try {
            deleteMutation.mutateAsync(selectedIds);
            setOpenAreYouSure(false)
        } catch (error) {
            console.log(error)
        }
    }
    return (
        <div>
            <PageHeader
                title={"Vendors"}
                onExport={() => console.log('Export')}
                onImport={() => console.log('Import')}
                onBulkAction={() => console.log('Bulk Action')}
                onDelete={() => setOpenAreYouSure(true)}
                onAdd={() => navigate("/vendor/form")}
                selectedCount={selectedCount}
                btnText={"Add Vendors"}

            />

            <div className="flex gap-4 my-4">
                <button
                    onClick={() => setStatusTab("active")}
                    className={`px-6 py-2.5 text-sm font-medium rounded-lg
      ${statusTab === "active"
                            ? "bg-[#f85606] text-white"
                            : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                        }`}
                >
                    Active Vendors
                </button>

                <button
                    onClick={() => setStatusTab("inactive")}
                    className={`px-6 py-2.5 text-sm font-medium rounded-lg
      ${statusTab === "inactive"
                            ? "bg-[#f85606] text-white"
                            : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                        }`}
                >
                    Inactive Vendors
                </button>
            </div>

            <SearchFilter
                searchValue={globalFilter}
                onSearchChange={setGlobalFilter}
                onFilter={() => console.log('Filter')}
                onReset={() => setGlobalFilter('')}
                placeholder={"Search by  name..."}
            />
            <MasterTable2
                columns={columns}
                data={vendors?.users || []}
                selectedCount={selectedCount}
                rowSelection={rowSelection}
                setRowSelection={setRowSelection}
                globalFilter={globalFilter}
                setGlobalFilter={setGlobalFilter}
                enableRowSelection={true}
                loading={isLoadingVendors}
                pageIndex={pageIndex}
                pageSize={pageSize}
                setPageIndex={setPageIndex}
                setPageSize={setPageSize}
                total={vendors?.pagination?.total || 0}
            />

            <AreYouSure
                title="Delete Vendors"
                description="Are you sure you want to delete this vendors?"
                onConfirm={handleDelete}
                open={openAreYouSure}
                setOpen={setOpenAreYouSure}
            />
        </div>
    );
}

