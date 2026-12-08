import { useState } from "react";
import type { IHeader } from "../interface/global.interface";
import Breadcrumbs from "./Breadcrumbs";
import CustomButton from "./Button";
import { AddIcon, ExportIcon, PrintIcon, RefreshIcon } from "../assets/Icon";
import { FilterIcon } from "lucide-react";
import * as XLSX from 'xlsx';


export const Header = ({
    title,
    refresh,
    printable,
    filteredData,
    loading,
    setOpenModal,
    listTitle,
    setEditData,
    // hideSearch,
    onSearch,
    exportData,
    exportFileName = "export"
    // importData
}: IHeader) => {
    const [searchValue, setSearchValue] = useState("");
    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value } = e.target;
        setSearchValue(value);

        if (onSearch) {
            onSearch(value);
        }
    };

    const handleExportToExcel = () => {
        if (!exportData || exportData.length === 0) {
            alert("No data to export");
            return;
        }

        try {
            const wb = XLSX.utils.book_new();

            const ws = XLSX.utils.json_to_sheet(exportData);

            const colWidths = Object.keys(exportData?.[0] || {}).map(key => ({
                wch: Math.max(
                    key.length,
                    ...exportData.map(row => String(row[key] || '').length)
                ) + 2
            }));
            ws['!cols'] = colWidths;

            XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

            const timestamp = new Date().toISOString().slice(0, 10);
            const fileName = `${exportFileName}_${timestamp}.xlsx`;

            XLSX.writeFile(wb, fileName);
        } catch (error) {
            console.error("Error exporting to Excel:", error);
            alert("Failed to export data to Excel");
        }
    };

    return (
        <div className="pt-4 px-3">
            <div className="grid grid-cols-2 gap-2">
                <div className="flex gap-2 flex-col">
                    <div className="text-[17px] flex font-semibold">{listTitle}</div>
                    <div>
                        <Breadcrumbs />
                    </div>
                </div>

                <div className="pt-3 flex flex-col gap-1">
                    <div className="flex justify-end flex-wrap gap-2">
                        {refresh && (
                            <div>
                                <CustomButton
                                    buttonText="Refresh"
                                    icon={<RefreshIcon />}
                                    loading={loading}
                                    onClick={refresh}
                                    bgColor="transparent"
                                    color="[#616161]"
                                    border={`1px solid primary`}
                                />
                            </div>
                        )}
                        {printable && (
                            <div>
                                <CustomButton
                                    buttonText="Print"
                                    icon={<PrintIcon />}
                                    loading={loading}
                                    onClick={printable}
                                    bgColor="transparent"
                                    color="[#616161]"
                                    border={`1px solid primary`}
                                />
                            </div>
                        )}
                        {filteredData && (
                            <div className="text-[13px]">
                                <CustomButton
                                    buttonText="Filter"
                                    startIcon={<FilterIcon />}
                                    loading={loading}
                                    onClick={filteredData}
                                    bgColor="transparent"
                                    color="[#616161]"
                                    border={`1px solid primary`}
                                />
                            </div>
                        )}
                        {exportData && (
                            <div className="text-[13px]">
                                <CustomButton
                                    buttonText="Export"
                                    startIcon={<ExportIcon />}
                                    loading={loading}
                                    onClick={handleExportToExcel}
                                    bgColor="transparent"
                                    color="[#616161]"
                                    border={`1px solid primary`}
                                />
                            </div>
                        )}
                    </div>
                    <div className="py-2 flex gap-4  justify-end ">
                        <div className="bg-[#f85606]   cursor-pointer  rounded-md w-fit">
                            {
                                title && (
                                    <CustomButton
                                        buttonText={title}
                                        startIcon={<AddIcon />}
                                        loading={loading}
                                        onClick={() => {
                                            if (setOpenModal) {
                                                setOpenModal(true);
                                            }
                                            if (setEditData) {
                                                setEditData("");
                                            }
                                        }}
                                    />
                                )
                            }
                        </div>
                    </div>


                </div>



            </div>
            <div className="w-full flex justify-end px-4" >
                <div className="max-w-[300px]" >
                    {onSearch && (
                        <div className="">
                            <div className="rounded-md">
                                <input
                                    className={`h-[35px] w-full placeholder:text-[15px] placeholder:text-[#616161]-400 focus:outline-none px-1 border rounded-md focus:ring-0 border-gray-400`}
                                    placeholder={"Search here"}
                                    type={"text"}
                                    value={searchValue}
                                    onChange={handleSearchChange}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
};