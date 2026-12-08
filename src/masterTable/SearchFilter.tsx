import { Search } from "lucide-react";
import type React from "react";

interface SearchFilterProps {
    searchValue: string;
    onSearchChange: (value: string) => void;
    onFilter?: () => void;
    onReset?: () => void;
    placeholder?: string;
}

export const SearchFilter: React.FC<SearchFilterProps> = ({
    searchValue,
    onSearchChange,
    onFilter,
    onReset,
    placeholder = 'Search...',
}) => {
    return (
        <div className="flex items-center gap-3 mb-4">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                    type="text"
                    value={searchValue}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder={placeholder}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                />
            </div>
            {onFilter && (
                <button
                    onClick={onFilter}
                    className="px-6 py-2.5 text-sm font-medium text-white bg-[#f85606] rounded-lg hover:bg-teal-600"
                >
                    Filter
                </button>
            )}
            {onReset && (
                <button
                    onClick={onReset}
                    className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                    Reset
                </button>
            )}
        </div>
    );
};