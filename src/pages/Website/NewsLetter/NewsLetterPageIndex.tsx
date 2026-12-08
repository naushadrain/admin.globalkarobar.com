

import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import React, { useState } from "react";
import { AreYouSure } from "../../../components/AreYouSure";
import { ENDPOINT } from "../../../constant/endpoint";
import type { INewsLetter, INewsLetterResp } from "../../../interface/website.interface";
import { MasterTable2 } from "../../../masterTable/MasterTable2";
import { PageHeader } from "../../../masterTable/PageHeader";
import { SearchFilter } from "../../../masterTable/SearchFilter";
import { useDeleteHandler } from "../../../services/mutation";
import useFetchData from "../../../services/query";





export default function NewsLetterPageIndex() {

    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [globalFilter, setGlobalFilter] = useState('');
    const [openAreYouSure, setOpenAreYouSure] = useState(false);
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(5);

    const { data: newsletterData, isLoading: isLoading } = useFetchData<INewsLetterResp>(ENDPOINT.newsletter, `${ENDPOINT.newsletter}?page=${pageIndex + 1}&limit=${pageSize}&search=${globalFilter}`);

    const columns = React.useMemo<ColumnDef<INewsLetter>[]>(
        () => [

            {
                accessorKey: 'email',
                header: 'EMAIL',
            },
        ],
        [],
    );

    const selectedCount = Object.keys(rowSelection).length;
    const selectedIds = Object.keys(rowSelection);


    const deleteMutation = useDeleteHandler(ENDPOINT.newsletter, ENDPOINT.newsletter);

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
                title={"Newsletter"}
                onExport={() => console.log('Export')}
                onImport={() => console.log('Import')}
                onBulkAction={() => console.log('Bulk Action')}
                onDelete={() => setOpenAreYouSure(true)}
                selectedCount={selectedCount}
            />
            <SearchFilter
                searchValue={globalFilter}
                onSearchChange={setGlobalFilter}
                onFilter={() => console.log('Filter')}
                onReset={() => setGlobalFilter('')}
                placeholder={"Search by  email..."}
            />
            <MasterTable2
                columns={columns}
                data={newsletterData?.data || []}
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
                total={newsletterData?.pagination?.totalPage || 0}
            />

            <AreYouSure
                title="Delete newsletter"
                description="Are you sure you want to delete this newsletter?"
                onConfirm={handleDelete}
                open={openAreYouSure}
                setOpen={setOpenAreYouSure}
            />

        </div>
    )
}