import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import { useCallback, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { AreYouSure } from "../../components/AreYouSure";
import InactiveUserBadge from "../../components/InactiveUserBadge";
import { TableAction } from "../../components/TableAction";
import { USER_ROLE } from "../../constant/constant";
import { ENDPOINT } from "../../constant/endpoint";
import type { IUser, IUserResp } from "../../interface/user.interface";
import { MasterTable2 } from "../../masterTable/MasterTable2";
import { PageHeader } from "../../masterTable/PageHeader";
import { SearchFilter } from "../../masterTable/SearchFilter";
import { useDeleteHandler } from "../../services/mutation";
import useFetchData from "../../services/query";
import apiClient from "../../services/request";
import { exportToExcel } from "../../utils/exportToExcel";

interface ICommonUserPageProps {
  role: string;
  title: string;
}

export default function CommonPageIndex({
  role,
  title,
}: ICommonUserPageProps) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  // Table state
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [globalFilter, setGlobalFilter] = useState("");
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusTab, setStatusTab] = useState<"active" | "inactive">("active");

  // Delete dialog state
  const [openAreYouSure, setOpenAreYouSure] = useState(false);

  // Activation dialog state
  const [openActivateDialog, setOpenActivateDialog] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [commissionRate, setCommissionRate] = useState("0");

  const isActive = statusTab === "active";

  // Retailers have no commission rate: hide the column and skip the rate dialog
  const showCommission = role !== USER_ROLE.RETAILER;

  // Fetch users
  const { data: users, isLoading: isUserLoading } = useFetchData<IUserResp>(
    ENDPOINT.users,
    `${ENDPOINT.users}?role=${encodeURIComponent(role)}&isActive=${isActive}&page=${pageIndex}&limit=${pageSize}&search=${encodeURIComponent(globalFilter)}`
  );

  // Single PATCH mutation for activation and deactivation.
  // The user ID is passed with each call so it is never stale.
  const statusMutation = useMutation({
    mutationFn: async ({
      id,
      body,
    }: {
      id: string;
      body: { isActive: boolean; commissionRate?: number };
    }) => {
      const response = await apiClient.patch(`${ENDPOINT.users}/${id}`, body);
      return response.data;
    },
  });

  // Bulk delete mutation
  const deleteMutation = useDeleteHandler(
    ENDPOINT.users,
    ENDPOINT.users
  );

  const isStatusUpdating = statusMutation.isPending;

  // Refresh user lists after changes
  const invalidateUsers = useCallback(() => {
    queryClient.invalidateQueries({
      queryKey: [ENDPOINT.users],
    });
  }, [queryClient]);

  // Open activation dialog or deactivate immediately
  const handleStatusChange = useCallback(
    (user: IUser, nextStatus: boolean) => {
      if (nextStatus === user.isActive || isStatusUpdating) {
        return;
      }

      // Activation always asks the admin first (rate or approve/reject)
      if (nextStatus) {
        setSelectedUserId(user._id);
        setCommissionRate(String(user.commissionRate ?? 0));
        setOpenActivateDialog(true);
        return;
      }

      // PATCH: deactivate user
      statusMutation.mutate(
        { id: user._id, body: { isActive: false } },
        {
          onSuccess: () => {
            toast.success("User deactivated successfully");
            invalidateUsers();
          },
          onError: (error) => {
            console.error("Failed to deactivate user:", error);
            toast.error("Failed to deactivate user");
          },
        }
      );
    },
    [isStatusUpdating, statusMutation, invalidateUsers]
  );

  // PATCH: activate user and update commission rate
  const handleActivateUser = useCallback(() => {
    const rate = Number(commissionRate);

    if (
      showCommission &&
      (commissionRate.trim() === "" ||
        !Number.isFinite(rate) ||
        rate < 0 ||
        rate > 100)
    ) {
      toast.error("Commission rate must be between 0 and 100");
      return;
    }

    if (!selectedUserId) {
      toast.error("Please select a user");
      return;
    }

    statusMutation.mutate(
      {
        id: selectedUserId,
        body: showCommission
          ? { isActive: true, commissionRate: rate }
          : { isActive: true },
      },
      {
        onSuccess: () => {
          toast.success(
            showCommission
              ? "User activated successfully"
              : `${title} approved successfully`
          );
          setOpenActivateDialog(false);
          setSelectedUserId("");
          setCommissionRate("0");
          invalidateUsers();
        },
        onError: (error) => {
          console.error("Failed to activate user:", error);
          toast.error("Failed to activate user");
        },
      }
    );
  }, [
    commissionRate,
    showCommission,
    title,
    selectedUserId,
    statusMutation,
    invalidateUsers,
  ]);

  // Cancel activation
  const handleCancelActivation = useCallback(() => {
    if (isStatusUpdating) return;

    setOpenActivateDialog(false);
    setSelectedUserId("");
    setCommissionRate("0");
  }, [isStatusUpdating]);

  // Status styling
  const getStatusClass = useCallback((active: boolean) => {
    return active
      ? "border-green-300 bg-green-100 text-green-800"
      : "border-red-300 bg-red-100 text-red-800";
  }, []);

  // Table columns
  const columns = useMemo<ColumnDef<IUser>[]>(
    () => [
      {
        accessorKey: "organization.organizationName",
        header: "ORGANIZATION NAME",
        cell: ({ row }) =>
          row.original.organization?.organizationName || "N/A",
      },
      {
        accessorKey: "email",
        header: "EMAIL",
        cell: ({ row }) => row.original.email || "N/A",
      },
      {
        accessorKey: "phone",
        header: "PHONE",
        cell: ({ row }) => row.original.phone || "N/A",
      },
      {
        accessorKey: "role",
        header: "ROLE",
        cell: ({ row }) => row.original.role || "N/A",
      },
      {
        accessorKey: "commonInfo.personalInfo.fullName",
        header: "FULL NAME",
        cell: ({ row }) =>
          row.original.commonInfo?.personalInfo?.fullName || "N/A",
      },
      ...(showCommission
        ? [
            {
              accessorKey: "commissionRate",
              header: "COMMISSION RATE",
              cell: ({ row }) => (
                <span className="font-medium text-gray-700">
                  {row.original.commissionRate ?? 0}%
                </span>
              ),
            } satisfies ColumnDef<IUser>,
          ]
        : []),
      {
        accessorKey: "isActive",
        header: "STATUS",
        cell: ({ row }) => {
          const user = row.original;

          return (
            <select
              value={String(user.isActive)}
              onChange={(event) =>
                handleStatusChange(user, event.target.value === "true")
              }
              disabled={isStatusUpdating}
              aria-label={`Status of ${user.email}`}
              className={`rounded-full border px-3 py-1.5 text-sm font-medium outline-none disabled:cursor-not-allowed disabled:opacity-50 ${getStatusClass(
                user.isActive
              )}`}
            >
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          );
        },
      },
      {
        id: "actions",
        header: "ACTIONS",
        cell: ({ row }) => (
          <TableAction
            onEdit={() => navigate(`/users/form/${row.original._id}`)}
            onShow={() => navigate(`/vendors/${row.original._id}`)}
          />
        ),
      },
    ],
    [navigate, handleStatusChange, getStatusClass, isStatusUpdating, showCommission]
  );

  // Selection information
  const selectedCount = Object.keys(rowSelection).length;
  const selectedIds = Object.keys(rowSelection);

  // Bulk delete
  const handleDelete = useCallback(async () => {
    if (selectedIds.length === 0) {
      toast.error("Please select at least one user");
      setOpenAreYouSure(false);
      return;
    }

    try {
      await deleteMutation.mutateAsync(selectedIds);

      setRowSelection({});
      setOpenAreYouSure(false);
      invalidateUsers();

      toast.success("Users deleted successfully");
    } catch (error) {
      console.error("Failed to delete users:", error);
      toast.error("Failed to delete users");
    }
  }, [selectedIds, deleteMutation, invalidateUsers]);

  // Export users
  const handleExport = useCallback(() => {
    const tableData = users?.users ?? [];

    // Selection keys are row IDs, so compare them with user IDs.
    const selectedRows = tableData.filter((user) =>
      selectedIds.includes(user._id)
    );

    const exportData =
      selectedRows.length > 0 ? selectedRows : tableData;

    if (exportData.length === 0) {
      toast.error("No users available to export");
      return;
    }

    const formatted = exportData.map((user) => ({
      "Organization Name": user.organization?.organizationName || "N/A",
      "Full Name": user.commonInfo?.personalInfo?.fullName || "N/A",
      Email: user.email || "N/A",
      Phone: user.phone || "N/A",
      Role: user.role || "N/A",
      ...(showCommission && {
        "Commission Rate": `${user.commissionRate ?? 0}%`,
      }),
      Status: user.isActive ? "Active" : "Inactive",
    }));

    exportToExcel(formatted, "users", "xlsx");
  }, [users, selectedIds, showCommission]);

  // Change active/inactive tabs
  const handleStatusTabChange = (tab: "active" | "inactive") => {
    setStatusTab(tab);
    setPageIndex(1);
    setRowSelection({});
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={title}
        onExport={handleExport}
        onDelete={() => {
          if (selectedCount === 0) {
            toast.error("Please select at least one user");
            return;
          }

          setOpenAreYouSure(true);
        }}
        onAdd={() => navigate("/users/form")}
        selectedCount={selectedCount}
        btnText={`Add ${title}`}
      />

      {/* Active and inactive tabs */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => handleStatusTabChange("active")}
          className={`rounded-lg px-5 py-2.5 text-sm font-medium transition ${
            statusTab === "active"
              ? "bg-[#f85606] text-white shadow-sm"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          Active {title}
        </button>

        <button
          type="button"
          onClick={() => handleStatusTabChange("inactive")}
          className={`relative rounded-lg px-5 py-2.5 text-sm font-medium transition ${
            statusTab === "inactive"
              ? "bg-[#f85606] text-white shadow-sm"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          Inactive {title}
          <InactiveUserBadge role={role} className="absolute -right-2 -top-2" />
        </button>
      </div>

      {/* Search */}
      <SearchFilter
        searchValue={globalFilter}
        onSearchChange={(value) => {
          setGlobalFilter(value);
          setPageIndex(1);
          setRowSelection({});
        }}
        onFilter={() => console.log("Filter")}
        onReset={() => {
          setGlobalFilter("");
          setPageIndex(1);
          setRowSelection({});
        }}
        placeholder="Search by name, email, or phone..."
      />

      {/* Users table */}
      <MasterTable2
        columns={columns}
        data={users?.users ?? []}
        selectedCount={selectedCount}
        rowSelection={rowSelection}
        setRowSelection={setRowSelection}
        globalFilter={globalFilter}
        setGlobalFilter={setGlobalFilter}
        enableRowSelection
        loading={isUserLoading}
        pageIndex={pageIndex}
        pageSize={pageSize}
        setPageIndex={setPageIndex}
        setPageSize={setPageSize}
        total={users?.pagination?.total ?? 0}
      />

      {/* Delete confirmation */}
      <AreYouSure
        title="Delete users"
        description="Are you sure you want to delete the selected users?"
        onConfirm={handleDelete}
        open={openAreYouSure}
        setOpen={setOpenAreYouSure}
      />

      {/* Activation dialog */}
      {openActivateDialog && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleCancelActivation();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="activate-user-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-5">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-[#f85606]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>

              <h2
                id="activate-user-title"
                className="text-xl font-semibold text-gray-900"
              >
                {showCommission ? "Activate User" : `Approve ${title}?`}
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                {showCommission
                  ? "Set the commission rate before activating this user. The status and commission rate will be updated together."
                  : `Do you want to approve this ${title.toLowerCase()}? Approving makes the account active. Rejecting keeps it inactive.`}
              </p>
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                handleActivateUser();
              }}
            >
              {showCommission && (
              <div className="mb-6">
                <label
                  htmlFor="commissionRate"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Commission Rate (%)
                </label>

                <div className="relative">
                  <input
                    id="commissionRate"
                    name="commissionRate"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    required
                    autoFocus
                    value={commissionRate}
                    onChange={(event) =>
                      setCommissionRate(event.target.value)
                    }
                    placeholder="Enter commission rate"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 pr-10 text-gray-900 outline-none transition focus:border-[#f85606] focus:ring-2 focus:ring-orange-100"
                  />

                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">
                    %
                  </span>
                </div>

                <p className="mt-2 text-xs text-gray-500">
                  Enter a percentage between 0 and 100.
                </p>
              </div>
              )}

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCancelActivation}
                  disabled={isStatusUpdating}
                  className={`rounded-lg border px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    showCommission
                      ? "border-gray-300 text-gray-700 hover:bg-gray-50"
                      : "border-red-300 text-red-700 hover:bg-red-50"
                  }`}
                >
                  {showCommission ? "Cancel" : "Reject"}
                </button>

                <button
                  type="submit"
                  disabled={isStatusUpdating}
                  autoFocus={!showCommission}
                  className="rounded-lg bg-[#f85606] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isStatusUpdating
                    ? "Updating..."
                    : showCommission
                      ? "Confirm Activation"
                      : "Approve"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
