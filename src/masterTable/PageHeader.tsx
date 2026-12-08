import { Download, FileEdit, Plus, Trash2, Upload } from "lucide-react";
import { Tooltip } from "../components/Tooltip";

interface PageHeaderProps {
    title: string;
    onExport?: () => void;
    onImport?: () => void;
    onBulkAction?: () => void;
    onDelete?: () => void;
    onAdd?: () => void;
    selectedCount?: number;
    btnText?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
    title,
    onExport,
    onImport,
    onBulkAction,
    onDelete,
    onAdd,
    selectedCount = 0,
    btnText,
}) => {
    return (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            {/* Title */}
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                {title}
            </h1>

            {/* Buttons */}
            <div className="flex items-center gap-2 overflow-x-auto sm:overflow-visible sm:flex-wrap scrollbar-hide">

                {onExport && (
                    <Tooltip label="Export Data">
                        <button
                            onClick={onExport}
                            className="btn-outline"
                        >
                            <Download className="w-4 h-4" />
                            <span className="hidden sm:inline">Export</span>
                        </button>
                    </Tooltip>
                )}

                {onImport && (
                    <Tooltip label="Import Data">
                        <button
                            onClick={onImport}
                            className="btn-outline"
                        >
                            <Upload className="w-4 h-4" />
                            <span className="hidden sm:inline">Import</span>
                        </button>
                    </Tooltip>
                )}

                {onBulkAction && (
                    <Tooltip label="Bulk Actions">
                        <button
                            onClick={onBulkAction}
                            disabled={selectedCount === 0}
                            className="btn-orange"
                        >
                            <FileEdit className="w-4 h-4" />
                            <span className="hidden sm:inline">Bulk Action</span>
                        </button>
                    </Tooltip>
                )}

                {onDelete && (
                    <Tooltip label="Delete Selected">
                        <button
                            onClick={onDelete}
                            disabled={selectedCount === 0}
                            className="btn-danger"
                        >
                            <Trash2 className="w-4 h-4" />
                            <span className="hidden sm:inline">Delete</span>
                        </button>
                    </Tooltip>
                )}

                {onAdd && (
                    <Tooltip label={btnText || "Add New"}>
                        <button
                            onClick={onAdd}
                            className="btn-primary"
                        >
                            <Plus className="w-4 h-4" />
                            <span className="hidden sm:inline">
                                {btnText || "Add New"}
                            </span>
                        </button>
                    </Tooltip>
                )}

            </div>
        </div>
    );
};
