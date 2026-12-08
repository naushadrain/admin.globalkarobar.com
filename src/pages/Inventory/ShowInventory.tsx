import Modal from "../../components/Modal";
import type { IBaseProps } from "../../interface/global.interface";
import type { IInventory } from "../../interface/inventory.interface";

interface IProps extends IBaseProps {
    data?: IInventory | null;
}

export const ShowInventory = ({ data, open, setOpen, title }: IProps) => {
    if (!data) return null;

    const product = data.product;
    const availableQuantity = data.quantity - (data?.reservedQuantity || 0) - (data?.damagedQuantity || 0);
    const profitMargin = (data?.mrpRate || 0) - (data.purchaseRate || 0);
    const profitPercentage = ((profitMargin / (data.purchaseRate || 0)) * 100).toFixed(2);

    return (
        <Modal
            isOpen={open}
            onClose={() => setOpen(false)}
            title={title}
            size="xl"
        >
            <div className="space-y-6">
                {/* Product Information */}
                <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Product Information</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm text-gray-500">Product Name</p>
                            <p className="font-medium text-gray-900">{product.productName}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Product Code</p>
                            <p className="font-medium text-gray-900">{product.productCode}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Barcode</p>
                            <p className="font-medium text-gray-900">{product.barcode}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Differentiator</p>
                            <p className="font-medium text-gray-900">{product.differenciator}</p>
                        </div>
                        {product.specifications?.length > 0 && (
                            <div className="col-span-2">
                                <p className="text-sm text-gray-500 mb-2">Specifications</p>
                                <div className="flex flex-wrap gap-2">
                                    {product.specifications.map((spec, index) => (
                                        <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                                            {spec.key}: {spec.value} {spec.unit}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Inventory Details */}
                <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Inventory Details</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm text-gray-500">Batch Number</p>
                            <p className="font-medium text-gray-900">{data.batchNo}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Transaction Type</p>
                            <span className="inline-block bg-green-100 text-green-800 text-sm px-2 py-1 rounded">
                                {data.transaction}
                            </span>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Date</p>
                            <p className="font-medium text-gray-900">{data.date}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Manufacture Date</p>
                            <p className="font-medium text-gray-900">{data.manufactureDate}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Size</p>
                            <p className="font-medium text-gray-900">{data.size}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Color</p>
                            <div className="flex items-center gap-2">
                                <div
                                    className="w-6 h-6 rounded border border-gray-300"
                                    style={{ backgroundColor: data.color }}
                                />
                                <span className="font-medium text-gray-900">{data.color}</span>
                            </div>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Status</p>
                            <span className={`inline-block text-sm px-2 py-1 rounded ${data.status === 'Available'
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                {data.status}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Stock Information */}
                <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Stock Information</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                            <p className="text-sm text-gray-500">Total Quantity</p>
                            <p className="text-2xl font-bold text-gray-900">{data.quantity}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Available</p>
                            <p className="text-2xl font-bold text-green-600">{availableQuantity}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Reserved</p>
                            <p className="text-2xl font-bold text-yellow-600">{data.reservedQuantity}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Damaged</p>
                            <p className="text-2xl font-bold text-red-600">{data.damagedQuantity}</p>
                        </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-200">
                        <div className="flex items-center gap-2">
                            <p className="text-sm text-gray-500">Minimum Threshold:</p>
                            <span className={`font-medium ${availableQuantity <= (data?.minimumThreshold || 0)
                                    ? 'text-red-600'
                                    : 'text-gray-900'
                                }`}>
                                {data.minimumThreshold} units
                            </span>
                            {availableQuantity <= (data?.minimumThreshold || 0) && (
                                <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                                    Low Stock Alert
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Pricing Information */}
                <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Pricing Information</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                            <p className="text-sm text-gray-500">Purchase Rate</p>
                            <p className="text-xl font-bold text-gray-900">Rs.{data?.purchaseRate?.toLocaleString()}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">MRP Rate</p>
                            <p className="text-xl font-bold text-gray-900">Rs.{data?.mrpRate?.toLocaleString()}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Profit Margin</p>
                            <p className="text-xl font-bold text-green-600">Rs.{profitMargin.toLocaleString()}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Profit %</p>
                            <p className="text-xl font-bold text-green-600">{profitPercentage}%</p>
                        </div>
                    </div>
                </div>

                {/* Remarks */}
                {data.remarks && (
                    <div className="bg-gray-50 rounded-lg p-4">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Remarks</h3>
                        <p className="text-gray-700">{data.remarks}</p>
                    </div>
                )}

                {/* Metadata */}
                <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Record Information</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <p className="text-gray-500">Created At</p>
                            <p className="font-medium text-gray-900">
                                {new Date(data.createdAt).toLocaleString()}
                            </p>
                        </div>
                        <div>
                            <p className="text-gray-500">Updated At</p>
                            <p className="font-medium text-gray-900">
                                {new Date(data.updatedAt).toLocaleString()}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </Modal>
    );
};