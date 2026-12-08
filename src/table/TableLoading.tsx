import { useEffect, useState } from "react";


const LoadingRow = () => (
    <div className="flex items-center p-4 space-x-4 animate-pulse bg-white">
        <div className="w-60 h-6  bg-gray-200 rounded"></div>
        <div className="flex items-center space-x-3">
            <div className="w-6 h-6 bg-gray-200 rounded-full"></div>
            <div className="w-40 h-6 bg-gray-200 rounded"></div>
        </div>
        <div className="w-60 h-6 bg-gray-200 rounded "></div>
        <div className="w-20 h-6 bg-gray-200 rounded"></div>
        <div className="flex space-x-2">
            <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
            <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
            <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
        </div>
    </div>
);

const DataTableWithShimmer = () => {
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 3000);

        return () => clearTimeout(timer);
    }, []);




    return (
        <div className="max-w-6xl mx-auto bg-gray-100 rounded-lg overflow-hidden shadow-lg">
            {isLoading && (
                <div className="divide-y  divide-gray-200">
                    <LoadingRow />
                    <LoadingRow />
                    <LoadingRow />
                    <LoadingRow />
                    <LoadingRow />
                </div>
            )
            }
        </div>
    );
};

export default DataTableWithShimmer;
