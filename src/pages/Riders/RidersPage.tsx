
// import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
// import React, { useState } from "react";
// import { TableAction } from "../../components/TableAction";
// import { MasterTable2 } from "../../masterTable/MasterTable2";
// import { PageHeader } from "../../masterTable/PageHeader";
// import { SearchFilter } from "../../masterTable/SearchFilter";
// import { AreYouSure } from "../../components/AreYouSure";






// export default function RidersPage() {
//     const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
//     const [globalFilter, setGlobalFilter] = useState('');
//     const [openAreYouSure, setOpenAreYouSure] = useState(false);
//     const [, setOpenModal] = useState(false);
//     const columns = React.useMemo<ColumnDef<any>[]>(
//         () => [
//             {
//                 accessorKey: 'riderId',
//                 header: 'RIDER ID',
//             },
//             {
//                 accessorKey: 'name',
//                 header: 'NAME',
//             },
//             {
//                 accessorKey: 'phone',
//                 header: 'PHONE',
//             },
//             {
//                 accessorKey: 'email',
//                 header: 'EMAIL',
//             },
//             {
//                 accessorKey: 'vehicleType',
//                 header: 'VEHICLE TYPE',
//             },
//             {
//                 accessorKey: 'status',
//                 header: 'STATUS',
//             },
//             {
//                 accessorKey: 'availability',
//                 header: 'AVAILABILITY',
//             },
//             {
//                 id: 'actions',
//                 header: 'ACTIONS',
//                 cell: ({ row }) => (
//                     <TableAction
//                         onEdit={() => {
//                             console.log(row.original);
//                         }}
//                         onShow={() => { }}
//                     />
//                 )
//             },

//         ],
//         []
//     );


//     const selectedCount = Object.keys(rowSelection).length;
//     const selectedIds = Object.keys(rowSelection);
//     console.log(selectedIds, "selectedIds")

//     const handleDelete = () => {
//         console.log("Deleting items: ", selectedIds);
//     }
//     return (
//         <div>
//             <PageHeader
//                 title={"Riders"}
//                 onExport={() => console.log('Export')}
//                 onImport={() => console.log('Import')}
//                 onBulkAction={() => console.log('Bulk Action')}
//                 onDelete={() => setOpenAreYouSure(true)}
//                 onAdd={() => setOpenModal(true)}
//                 selectedCount={selectedCount}
//                 btnText={"Add Riders"}

//             />
//             <SearchFilter
//                 searchValue={globalFilter}
//                 onSearchChange={setGlobalFilter}
//                 onFilter={() => console.log('Filter')}
//                 onReset={() => setGlobalFilter('')}
//                 placeholder={"Search by  name..."}
//             />
//             <MasterTable2
//                 columns={columns}
//                 data={[]}
//                 selectedCount={selectedCount}
//                 rowSelection={rowSelection}
//                 setRowSelection={setRowSelection}
//                 globalFilter={globalFilter}
//                 setGlobalFilter={setGlobalFilter}
//                 enableRowSelection={true}
//             />

//             <AreYouSure
//                 title="Delete Riders"
//                 description="Are you sure you want to delete this riders?"
//                 onConfirm={handleDelete}
//                 open={openAreYouSure}
//                 setOpen={setOpenAreYouSure}
//             />
//         </div>
//     );
// }