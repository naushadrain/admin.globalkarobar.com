export default function UnderDevelopment() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="text-center">
                {/* Icon */}
                <div className="text-6xl mb-6">🚧</div>
                
                {/* Title */}
                <h1 className="text-2xl font-semibold text-gray-900 mb-3">
                    Under Development
                </h1>
                
                {/* Description */}
                <p className="text-gray-600 mb-8">
                    We're working on something great. Check back soon!
                </p>
                
                {/* Status Badge */}
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-200">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-sm font-medium text-blue-700">
                        Coming Soon
                    </span>
                </div>
            </div>
        </div>
    )
}