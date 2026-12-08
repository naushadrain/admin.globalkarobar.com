import React, { useState } from "react";
import type { IAboutUs, IAboutUsResp } from "../../../interface/website.interface";
import useFetchData from "../../../services/query";
import { ENDPOINT } from "../../../constant/endpoint";
import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import { TableAction } from "../../../components/TableAction";
import { useDeleteHandler } from "../../../services/mutation";
import { AreYouSure } from "../../../components/AreYouSure";
import { MasterTable2 } from "../../../masterTable/MasterTable2";
import { SearchFilter } from "../../../masterTable/SearchFilter";
import { PageHeader } from "../../../masterTable/PageHeader";
import { BannerForm } from "./BannerForm";
import { ShowBanner } from "./ShowBanner";





export default function BannerPageIndex() {

    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [globalFilter, setGlobalFilter] = useState('');
    const [openAreYouSure, setOpenAreYouSure] = useState(false);
    const [openModal, setOpenModal] = useState(false);
    const [data, setData] = useState<IAboutUs | null>(null);
    const [viewOpen, setViewOpen] = useState(false)
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(5);
    const { data: banners, isLoading: isLoadingBanners } = useFetchData<IAboutUsResp>(ENDPOINT.banner, `${ENDPOINT.banner}?page=${pageIndex + 1}&limit=${pageSize}&search=${globalFilter}`);

    const columns = React.useMemo<ColumnDef<IAboutUs>[]>(
        () => [
            {
                accessorKey: 'title',
                header: 'TITLE',
            },
            {
                accessorKey: 'content',
                header: 'CONTENT',
                cell: ({ row }) => (
                    <span>{row?.original?.content?.slice(0, 30)}... </span>
                )
            },
            {
                accessorKey: 'image',
                header: 'IMAGE',
                cell: ({ row }) => (
                    <div className="flex items-center">
                        <img
                            src={row.original.imageUrl}
                            alt={row.original.title}
                            className="w-12 h-12 object-cover rounded-md"
                        />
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
                        onShow={() => {
                            setViewOpen(true);
                            setData(row.original);
                        }}
                    />
                )
            },
        ],
        [],
    );

    const selectedCount = Object.keys(rowSelection).length;
    const selectedIds = Object.keys(rowSelection);


    const deleteMutation = useDeleteHandler(ENDPOINT.banner, ENDPOINT.banner);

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
                title={"Banner"}
                onExport={() => console.log('Export')}
                onImport={() => console.log('Import')}
                onBulkAction={() => console.log('Bulk Action')}
                onDelete={() => setOpenAreYouSure(true)}
                onAdd={() => {
                    setOpenModal(true)
                    setData(null)
                }}
                selectedCount={selectedCount}
                btnText={"Add Banner"}
            />
            <SearchFilter
                searchValue={globalFilter}
                onSearchChange={setGlobalFilter}
                onFilter={() => console.log('Filter')}
                onReset={() => setGlobalFilter('')}
                placeholder={"Search by banner name..."}
            />
            <MasterTable2
                columns={columns}
                data={banners?.data || []}
                selectedCount={selectedCount}
                rowSelection={rowSelection}
                setRowSelection={setRowSelection}
                globalFilter={globalFilter}
                setGlobalFilter={setGlobalFilter}
                enableRowSelection={true}
                loading={isLoadingBanners}
                pageIndex={pageIndex}
                pageSize={pageSize}
                setPageIndex={setPageIndex}
                setPageSize={setPageSize}
                total={banners?.pagination?.totalPage || 0}
            />

            <AreYouSure
                title="Delete Banner"
                description="Are you sure you want to delete this banner?"
                onConfirm={handleDelete}
                open={openAreYouSure}
                setOpen={setOpenAreYouSure}
            />

            <BannerForm
                open={openModal}
                setOpen={setOpenModal}
                title={data ? "Edit" : "Add"}
                data={data || null}
            />

            <ShowBanner
                data={data}
                open={viewOpen}
                setOpen={setViewOpen}
                title={"Show Banner"}
            />
        </div>
    )
}