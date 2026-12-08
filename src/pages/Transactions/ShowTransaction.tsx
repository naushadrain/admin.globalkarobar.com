import { ExternalLink, ImageOff, Maximize2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Modal from "../../components/Modal";
import type { IBaseProps } from "../../interface/global.interface";
import type { ITransaction } from "../../interface/transaction.interface";

interface IProps extends IBaseProps {
    data: ITransaction | null;
}

export const ShowTransaction = ({ data, open, setOpen, title }: IProps) => {
    const [preview, setPreview] = useState<{ src: string; alt: string } | null>(null);

    if (!data) return null;

    const {
        predefinedBillNo,
        date,
        category,
        productList,
        remarks,
        totalAmount,
        discount,
        tax,
        payableAmount,
        transactionNo,
        transactionImage,
        paymentMethod,
        paymentStatus,
        deliveryStatus,
    } = data;

    const grandTotal = (productList || []).reduce(
        (totals, item) => ({
            quantity: totals.quantity + (item.quantity || 0),
            totalAmount: totals.totalAmount + (item.totalAmount || 0),
            payableAmount: totals.payableAmount + (item.payableAmount || 0),
        }),
        { quantity: 0, totalAmount: 0, payableAmount: 0 }
    );

    const getStatusBadge = (status: string) => {
        const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
        const statusColors: Record<string, string> = {
            delivered: 'bg-green-100 text-green-800',
            paid: 'bg-green-100 text-green-800',
            pending: 'bg-yellow-100 text-yellow-800',
            shipped: 'bg-blue-100 text-blue-800',
            cancelled: 'bg-red-100 text-red-800',
            failed: 'bg-red-100 text-red-800',
        };
        return (
            <span className={`${baseClasses} ${statusColors[status?.toLowerCase()] || 'bg-gray-100 text-gray-800'}`}>
                {status}
            </span>
        );
    };

    return (
        <Modal isOpen={open} onClose={() => setOpen(false)} title={title} size="xl">
            <div className="space-y-5">
                <div className="bg-linear-to-br from-indigo-50 to-blue-50 rounded-lg p-5 border border-indigo-100">
                    <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
                        <h3 className="font-semibold text-lg text-gray-900">Transaction Summary</h3>
                        <div className="flex gap-6 flex-wrap">
                            <div>
                                <p className="text-xs text-gray-500 mb-1">Bill No</p>
                                <p className="text-sm font-medium">{predefinedBillNo}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 mb-1">Transaction No</p>
                                <p className="text-sm font-medium">{transactionNo}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 mb-1">Date</p>
                                <p className="text-sm font-medium">{date}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 mb-1">Category</p>
                                <p className="text-sm font-medium">{category}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 mb-1">Payment Status</p>
                                {getStatusBadge(paymentStatus)}
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 mb-1">Delivery Status</p>
                                {getStatusBadge(deliveryStatus)}
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-white rounded-md p-3 shadow-sm">
                            <p className="text-xs text-gray-500 mb-1">Total Amount</p>
                            <p className="text-xl font-bold text-gray-900">Rs.{totalAmount}</p>
                        </div>
                        <div className="bg-white rounded-md p-3 shadow-sm">
                            <p className="text-xs text-gray-500 mb-1">Discount</p>
                            <p className="text-xl font-bold text-gray-900">Rs.{discount}</p>
                        </div>
                        <div className="bg-white rounded-md p-3 shadow-sm">
                            <p className="text-xs text-gray-500 mb-1">Tax</p>
                            <p className="text-xl font-bold text-gray-900">{tax}%</p>
                        </div>
                        <div className="bg-white rounded-md p-3 shadow-sm">
                            <p className="text-xs text-gray-500 mb-1">Payable Amount</p>
                            <p className="text-xl font-bold text-gray-900">Rs.{payableAmount}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <div className="bg-gray-50 px-5 py-3 border-b border-gray-200">
                        <h3 className="font-semibold text-base text-gray-900">Product List</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr className="text-left text-xs font-semibold text-gray-600 uppercase">
                                    <th className="px-4 py-2">Image</th>
                                    <th className="px-4 py-2">Product</th>
                                    <th className="px-4 py-2">Code</th>
                                    <th className="px-4 py-2">Per Pcs Price</th>
                                    <th className="px-4 py-2">Quantity</th>
                                    <th className="px-4 py-2">Total Amount</th>
                                    <th className="px-4 py-2">Payable Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {productList?.map((item) => {
                                    const productImage = item.product?.images?.[0]?.image;
                                    return (
                                    <tr key={item._id}>
                                        <td className="px-4 py-2">
                                            {productImage ? (
                                                <button
                                                    type="button"
                                                    onClick={() => setPreview({ src: productImage, alt: item.product?.productName || "Product" })}
                                                    className="block cursor-zoom-in"
                                                    title="Click to view full image"
                                                >
                                                    <img
                                                        src={productImage}
                                                        alt={item.product?.productName}
                                                        className="h-12 w-12 rounded-md border border-gray-200 object-cover transition hover:opacity-80"
                                                    />
                                                </button>
                                            ) : (
                                                <span className="flex h-12 w-12 items-center justify-center rounded-md border border-dashed border-gray-200 text-gray-300">
                                                    <ImageOff size={18} />
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-2">{item.product?.productName}</td>
                                        <td className="px-4 py-2">{item.product?.productCode}</td>
                                        <td className="px-4 py-2">Rs.{item.mrpRate}</td>
                                        <td className="px-4 py-2">{item.quantity}</td>
                                        <td className="px-4 py-2">Rs.{item.totalAmount}</td>
                                        <td className="px-4 py-2 font-medium text-gray-900">Rs.{item.payableAmount}</td>
                                    </tr>
                                    );
                                })}
                            </tbody>
                            {!!productList?.length && (
                                <tfoot className="border-t-2 border-gray-200 bg-orange-50/60">
                                    <tr className="text-sm font-semibold text-gray-900">
                                        <td className="px-4 py-3" colSpan={4}>Grand Total</td>
                                        <td className="px-4 py-3">{grandTotal.quantity}</td>
                                        <td className="px-4 py-3">Rs.{grandTotal.totalAmount.toLocaleString("en-IN")}</td>
                                        <td className="px-4 py-3">
                                            <span className="inline-flex rounded-md bg-[#f85606] px-3 py-1 text-white shadow-sm">
                                                Rs.{grandTotal.payableAmount.toLocaleString("en-IN")}
                                            </span>
                                        </td>
                                    </tr>
                                </tfoot>
                            )}
                        </table>
                    </div>
                </div>

                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <div className="bg-gray-50 px-5 py-3 border-b border-gray-200">
                        <h3 className="font-semibold text-base text-gray-900">Payment Summary</h3>
                    </div>
                    <div className="p-5 space-y-1">
                        <InfoRow label="Payment Method" value={paymentMethod} />
                        <InfoRow label="Remarks" value={remarks || "N/A"} />
                        {transactionImage && (
                            <div className="pt-3">
                                <p className="text-xs text-gray-500 mb-1">Transaction Image</p>
                                <button
                                    type="button"
                                    onClick={() => setPreview({ src: transactionImage, alt: "Transaction" })}
                                    className="group relative block cursor-zoom-in"
                                    title="Click to view full image"
                                >
                                    <img
                                        src={transactionImage}
                                        alt="Transaction"
                                        className="w-full max-w-[200px] h-[200px] object-contain rounded-lg border border-gray-300 shadow-sm transition group-hover:opacity-80"
                                    />
                                    <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-md bg-black/60 px-2 py-1 text-xs text-white">
                                        <Maximize2 size={12} /> View full
                                    </span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {preview && <ImagePreview src={preview.src} alt={preview.alt} onClose={() => setPreview(null)} />}
        </Modal>
    );
};

// Full-screen image viewer, rendered above the details modal
const ImagePreview = ({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) => {
    useEffect(() => {
        // Capture phase so Escape closes only the preview, not the modal underneath
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.stopPropagation();
                onClose();
            }
        };
        window.addEventListener("keydown", handleKeyDown, true);
        return () => window.removeEventListener("keydown", handleKeyDown, true);
    }, [onClose]);

    return createPortal(
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-label={alt}
        >
            <div className="absolute right-4 top-4 flex gap-2">
                <a
                    href={src}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
                    title="Open in new tab"
                >
                    <ExternalLink size={18} />
                </a>
                <button
                    type="button"
                    onClick={onClose}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
                    title="Close"
                >
                    <X size={20} />
                </button>
            </div>
            <img
                src={src}
                alt={alt}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[90vh] max-w-[95vw] rounded-lg object-contain shadow-2xl"
            />
        </div>,
        document.body
    );
};

const InfoRow = ({ label, value }: { label: string; value: string | number | null | undefined }) => (
    <div className="flex justify-between py-2 border-b border-gray-100 last:border-0">
        <span className="text-gray-600 text-sm">{label}</span>
        <span className="text-gray-900 text-sm font-medium">{value ?? "N/A"}</span>
    </div>
);
