import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import React, { useState } from "react";
import { TableAction } from "../../components/TableAction";
import { MasterTable2 } from "../../masterTable/MasterTable2";
import { PageHeader } from "../../masterTable/PageHeader";
import { SearchFilter } from "../../masterTable/SearchFilter";
import { AreYouSure } from "../../components/AreYouSure";
import { ProductForm } from "./ProductForm";
import useFetchData from "../../services/query";
import { type IProduct, type IProductResp } from "../../interface/product.interface";
import { ENDPOINT } from "../../constant/endpoint";
import { useDeleteHandler } from "../../services/mutation";
import { ProductShow } from "./ProductShow";
import { exportToExcel } from "../../utils/exportToExcel";
import { decodeToken } from "../../utils/validateToken";
import { TOKEN_NAME, USER_ROLE } from "../../constant/constant";


export default function ProductsPage() {
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [globalFilter, setGlobalFilter] = useState('');
    const [openAreYouSure, setOpenAreYouSure] = useState(false);
    const [openModal, setOpenModal] = useState(false);
    const [showOpenModal, setShowOpenModal] = useState(false);
    const [data, setData] = useState<IProduct | null>(null);
    const selectedCount = Object.keys(rowSelection).length;
    const selectedIds = Object.keys(rowSelection);
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(5);
    const user = decodeToken(localStorage.getItem(TOKEN_NAME) || "");
    const isSuperAdmin = [
        USER_ROLE.SUPERADMIN,
    ].includes(user?.role as string);

    const { data: products, isLoading: isLoadingProducts } = useFetchData<IProductResp>(ENDPOINT.myproducts, `${ENDPOINT.myproducts}?page=${pageIndex + 1}&limit=${pageSize}&search=${globalFilter}`);

    const columns = React.useMemo<ColumnDef<IProduct>[]>(
        () => [

            {
                accessorKey: 'category',
                header: 'CATEGORY',
                cell: ({ row }) => row?.original?.category?.name
            },
            {
                accessorKey: 'brand',
                header: 'BRAND',
                cell: ({ row }) => row?.original?.brand?.name
            },
            {
                accessorKey: 'productName',
                header: 'PRODUCT NAME',
                cell: ({ row }) => (
                    <span>{row?.original?.productName?.slice(0, 15)}</span>
                )
            },
            {
                accessorKey: 'productCode',
                header: 'PRODUCT CODE',
            },
            {
                accessorKey: 'mrpRate',
                header: 'MRP RATE',
            },
            {
                accessorKey: 'minimumOrderQuantity',
                header: 'MINIMUM ORDER QUANTITY',
            },
            {
                accessorKey: 'stockCount',
                header: 'STOCK COUNT',
            },
            {
                accessorKey: 'isActive',
                header: 'STATUS',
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
                            setShowOpenModal(true);
                            setData(row.original);
                        }}
                    />
                )
            },

        ],
        []
    );




    const deleteMutation = useDeleteHandler(`${ENDPOINT.product}`, ENDPOINT.myproducts);

    const handleDelete = async () => {
        try {
            await deleteMutation.mutateAsync(selectedIds);
            setOpenAreYouSure(false)
        } catch (error) {
            console.log(error)
        }
    }

    const handleExport = () => {
        const tableData = products?.products || [];
        const selectedRows = Object.keys(rowSelection).map(
            (index) => tableData[Number(index)]
        );
        const exportData = selectedRows.length > 0 ? selectedRows : tableData;
        const formatted = exportData.map((data) => ({
            "Category Name": data.category?.name || "N/A",
            "Brand Name": data.brand?.name || "N/A",
            "Product Name": data.productName || "N/A",
            "Product Code": data.productCode || "N/A",
            "MRP Rate": data.mrpRate || "N/A",
            "Minimum Order Quantity": data.minimumOrderQuantity || "N/A",
            "Stock Count": data.stockCount || "N/A",
            "Total Sold": data.totalSold || "N/A",
            "Details": data.details || "N/A",
            "Status": data.isActive ? "Active" : "Inactive",
        }));
        exportToExcel(formatted, "product", "xlsx");
    };

    return (
        <div>
            <PageHeader
                title={"Products"}
                onExport={handleExport}
                onDelete={() => setOpenAreYouSure(true)}
                onAdd={
                    !isSuperAdmin
                        ? () => {
                            setOpenModal(true);
                            setData(null);
                        }
                        : undefined
                }

                selectedCount={selectedCount}
                btnText={"Add Product"}

            />
            <SearchFilter
                searchValue={globalFilter}
                onSearchChange={setGlobalFilter}
                onFilter={() => console.log('Filter')}
                onReset={() => setGlobalFilter('')}
                placeholder={"Search by product name..."}
            />
            <MasterTable2
                columns={columns}
                data={products?.products || []}
                selectedCount={selectedCount}
                rowSelection={rowSelection}
                setRowSelection={setRowSelection}
                globalFilter={globalFilter}
                setGlobalFilter={setGlobalFilter}
                enableRowSelection={true}
                loading={isLoadingProducts}
                pageIndex={pageIndex}
                pageSize={pageSize}
                setPageIndex={setPageIndex}
                setPageSize={setPageSize}
                total={products?.pagination?.total || 0}
            />

            <AreYouSure
                title="Delete Product"
                description="Are you sure you want to delete this product?"
                onConfirm={handleDelete}
                open={openAreYouSure}
                setOpen={setOpenAreYouSure}
            />

            <ProductForm
                open={openModal}
                setOpen={setOpenModal}
                title={data ? "Edit" : "Add"}
                data={data || null}
            />

            <ProductShow
                open={showOpenModal}
                setOpen={setShowOpenModal}
                title="Product Show"
                data={data}
            />
        </div>
    );
}