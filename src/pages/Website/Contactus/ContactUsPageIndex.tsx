

import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import React, { useState } from "react";
import { AreYouSure } from "../../../components/AreYouSure";
import { ENDPOINT } from "../../../constant/endpoint";
import type { IContactUs, IContactResp } from "../../../interface/website.interface";
import { MasterTable2 } from "../../../masterTable/MasterTable2";
import { PageHeader } from "../../../masterTable/PageHeader";
import { SearchFilter } from "../../../masterTable/SearchFilter";
import { useDeleteHandler } from "../../../services/mutation";
import useFetchData from "../../../services/query";





export default function ContactUsPageIndex() {

    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [globalFilter, setGlobalFilter] = useState('');
    const [openAreYouSure, setOpenAreYouSure] = useState(false);
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(5);

    const { data: contactUsData, isLoading: isContactUsLoading } = useFetchData<IContactResp>(ENDPOINT.contactus, `${ENDPOINT.contactus}?page=${pageIndex + 1}&limit=${pageSize}&search=${globalFilter}`);

    const columns = React.useMemo<ColumnDef<IContactUs>[]>(
        () => [
            {
                accessorKey: 'name',
                header: 'NAME',
            },
            {
                accessorKey: 'email',
                header: 'EMAIL',
            },
            {
                accessorKey: "address",
                header: "ADDRESS",
            },
            {
                accessorKey: "contact",
                header: "CONTACT",
            },
            {
                accessorKey: "subject",
                header: "SUBJECT",
            },
            {
                accessorKey: "message",
                header: "MESSAGE",
            }
        ],
        [],
    );

    const selectedCount = Object.keys(rowSelection).length;
    const selectedIds = Object.keys(rowSelection);


    const deleteMutation = useDeleteHandler(ENDPOINT.contactus, ENDPOINT.contactus);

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
                title={"Contact Us"}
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
                placeholder={"Search by  name..."}
            />
            <MasterTable2
                columns={columns}
                data={contactUsData?.data || []}
                selectedCount={selectedCount}
                rowSelection={rowSelection}
                setRowSelection={setRowSelection}
                globalFilter={globalFilter}
                setGlobalFilter={setGlobalFilter}
                enableRowSelection={true}
                loading={isContactUsLoading}
                pageIndex={pageIndex}
                pageSize={pageSize}
                setPageIndex={setPageIndex}
                setPageSize={setPageSize}
                total={contactUsData?.pagination?.totalPage || 0}
            />

            <AreYouSure
                title="Delete contact us "
                description="Are you sure you want to delete this contact us ?"
                onConfirm={handleDelete}
                open={openAreYouSure}
                setOpen={setOpenAreYouSure}
            />

        </div>
    )
}