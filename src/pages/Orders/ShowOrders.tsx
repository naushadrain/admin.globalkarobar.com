import Modal from "../../components/Modal";
import type { IBaseProps } from "../../interface/global.interface";
import type { IOrder } from "../../interface/order.interface";

interface IProps extends IBaseProps {
    data: IOrder | null;
}

export const ShowOrder = ({ data, open, setOpen, title }: IProps) => {
    if (!data) return null;

    const {
        product,
        user,
        size,
        color,
        quantity,
        mrpRate,
        deliveryStatus,
        paymentStatus,
        totalAmount,
    } = data;

    const getStatusBadge = (status: string, type: 'delivery' | 'payment') => {
        const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";

        if (type === 'delivery') {
            const statusColors: Record<string, string> = {
                'delivered': 'bg-green-100 text-green-800',
                'pending': 'bg-yellow-100 text-yellow-800',
                'shipped': 'bg-blue-100 text-blue-800',
                'cancelled': 'bg-red-100 text-red-800',
            };
            return (
                <span className={`${baseClasses} ${statusColors[status?.toLowerCase()] || 'bg-gray-100 text-gray-800'}`}>
                    {status}
                </span>
            );
        } else {
            const statusColors: Record<string, string> = {
                'paid': 'bg-green-100 text-green-800',
                'pending': 'bg-yellow-100 text-yellow-800',
                'failed': 'bg-red-100 text-red-800',
            };
            return (
                <span className={`${baseClasses} ${statusColors[status?.toLowerCase()] || 'bg-gray-100 text-gray-800'}`}>
                    {status}
                </span>
            );
        }
    };

    const shippingAddress = user?.commonInfo?.contactInfo?.shippingAddress;


    const getProductImage = () => {
        if (!product?.images || product?.images.length === 0) return null;
        const matched = product?.images.find(img =>
            img.sizesAvailable?.includes(size)
        );
        return matched?.image || product?.images[0].image;
    };

    return (
        <Modal
            isOpen={open}
            onClose={() => setOpen(false)}
            title={title}
            size="xl"
        >
            <div className="space-y-5">

                {/* Order Summary Card */}
                <div className="bg-linear-to-br from-indigo-50 to-blue-50 rounded-lg p-5 border border-indigo-100">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-lg text-gray-900">Order Summary</h3>
                        <div className="flex gap-6">
                            <div>
                                <p className="text-xs text-gray-500 mb-1">Order ID</p>
                                {data._id?.slice(-8)}
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 mb-1">Payment Status</p>
                                {getStatusBadge(deliveryStatus, 'payment')}
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 mb-1">Delivery Status</p>
                                {getStatusBadge(paymentStatus, 'delivery')}
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        <div className="bg-white rounded-md p-3 shadow-sm">
                            <p className="text-xs text-gray-500 mb-1">Quantity</p>
                            <p className="text-xl font-bold text-gray-900">{quantity}</p>
                        </div>
                        <div className="bg-white rounded-md p-3 shadow-sm">
                            <p className="text-xs text-gray-500 mb-1">MRP Rate</p>
                            <p className="text-xl font-bold text-gray-900">Rs.{mrpRate}</p>
                        </div>
                        <div className="bg-white rounded-md p-3 shadow-sm">
                            <p className="text-xs text-gray-500 mb-1">Total Amount</p>
                            <p className="text-xl font-bold text-gray-900">Rs.{totalAmount === 0 ? (mrpRate * quantity) : totalAmount}</p>
                        </div>
                        <div className="bg-white rounded-md p-3 shadow-sm">
                            <p className="text-xs text-gray-500 mb-1">Size</p>
                            <p className="text-xl font-bold text-gray-900">{size}</p>
                        </div>
                        <div className="bg-white rounded-md p-3 shadow-sm">
                            <p className="text-xs text-gray-500 mb-1">Color</p>
                            <p className={`text-xl w-5 h-5 font-bold rounded-full border border-gray-500 bg-[${color}]`}></p>
                        </div>
                    </div>
                </div>

                {/* Product Details */}
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <div className="bg-gray-50 px-5 py-3 border-b border-gray-200">
                        <h3 className="font-semibold text-base text-gray-900">Product Details</h3>
                    </div>

                    <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-6">

                        {/* Product Image */}
                        <div className="flex justify-center items-start">
                            {getProductImage() && (
                                <img
                                    src={getProductImage() || ''}
                                    alt={product?.productName}
                                    className="w-full max-w-[200px] h-[200px] object-contain rounded-lg border border-gray-300 shadow-sm"
                                />
                            )}
                        </div>

                        {/* Product Info */}
                        <div className="md:col-span-2 space-y-1">
                            <InfoRow label="Product Name" value={product?.productName} />
                            <InfoRow label="Product Code" value={product?.productCode} />

                            {product?.details && (
                                <div className="pt-3">
                                    <p className="text-xs text-gray-500 mb-1">Description</p>
                                    <p className="text-sm text-gray-700 leading-relaxed">
                                        {product?.details}
                                    </p>
                                </div>
                            )}
                        </div>

                    </div>
                </div>


                {/* Customer Information */}
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <div className="bg-gray-50 px-5 py-3 border-b border-gray-200">
                        <h3 className="font-semibold text-base text-gray-900">Customer Information</h3>
                    </div>
                    <div className="p-5 space-y-1">
                        <InfoRow
                            label="Full Name"
                            value={user?.commonInfo?.personalInfo?.fullName}
                        />
                        <InfoRow label="Email" value={user?.email} />
                        <InfoRow
                            label="Phone"
                            value={user?.commonInfo?.contactInfo?.shippingAddress?.contactNo}
                        />
                        <InfoRow
                            label="Shipping Address"
                            value={
                                shippingAddress
                                    ? `${shippingAddress.address}, ${shippingAddress.city}, ${shippingAddress.state}, ${shippingAddress.zip}`
                                    : "N/A"
                            }
                        />
                    </div>
                </div>

                {/* Payment Summary */}
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <div className="bg-gray-50 px-5 py-3 border-b border-gray-200">
                        <h3 className="font-semibold text-base text-gray-900">Payment Summary</h3>
                        <img 
                            src={data?.transactionImage}
                            alt="Payment QR Code"
                            className="w-full max-w-[200px] h-[200px] object-contain rounded-lg border border-gray-300 shadow-sm"
                        />
                    </div>
                    <div className="p-5">
                        <div className="pt-3 border-t-2 border-gray-300">
                            <div className="flex justify-between items-center">
                                <span className="text-base font-semibold text-gray-900">Total Amount</span>
                                <span className="text-2xl font-bold text-indigo-600">Rs.{totalAmount === 0 ? (mrpRate * quantity) : totalAmount}</span>
                            </div>
                        </div>
                       
                    </div>
                </div>

            </div>
        </Modal>
    );
};

const InfoRow = ({ label, value }: { label: string; value: string | number | null | undefined }) => (
    <div className="flex justify-between py-2 border-b border-gray-100 last:border-0">
        <span className="text-gray-600 text-sm">{label}</span>
        <span className="text-gray-900 text-sm font-medium">{value ?? "N/A"}</span>
    </div>
);
