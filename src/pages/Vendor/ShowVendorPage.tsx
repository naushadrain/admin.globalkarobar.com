import { ArrowLeft } from "lucide-react";
import { useParams } from "react-router-dom";
import { ENDPOINT } from "../../constant/endpoint";
import type { IUser } from "../../interface/user.interface";
import useFetchData from "../../services/query";

export default function ShowUserDetailsPage() {
    const { id } = useParams<{ id: string }>();

    const { data: userData, isLoading } = useFetchData<IUser>(ENDPOINT.users, `${ENDPOINT.users}/${id}`);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen bg-gray-50">
                <div className="text-center">
                    <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-b border-gray-300lue-600 border-r-transparent mb-4"></div>
                    <p className="text-gray-600">Loading user details...</p>
                </div>
            </div>
        );
    }

    if (!userData) {
        return (
            <div className="flex items-center justify-center h-screen bg-gray-50">
                <div className="text-center">
                    <p className="text-gray-600 text-lg">No user data found.</p>
                </div>
            </div>
        );
    }

    const {
        email,
        phone,
        role,
        commonInfo,
        financialInfo,
        identityInformation,
    } = userData;

    return (
        <div className="h-screen bg-gray-50 overflow-hidden flex flex-col">
            <div className="flex-1 max-w-[1600px] mx-auto w-full p-4">
                {/* Header */}
                <button
                    type="button"
                    onClick={() => window.history.back()}
                    className="mb-3 px-3 py-1.5 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors inline-flex items-center gap-2"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                </button>

                {/* Main Content Grid */}
                <div className="grid grid-cols-12 gap-4 h-[calc(100vh-100px)]">
                    <div className="col-span-3 space-y-4">
                        <div className="bg-white rounded-lg shadow p-4">
                            <div className="flex flex-col items-center">
                                {identityInformation?.profileImage ? (
                                    <img
                                        src={identityInformation.profileImage}
                                        alt="Profile"
                                        className="h-24 w-24 rounded-full border-2 border-gray-200 object-cover mb-3"
                                    />
                                ) : (
                                    <div className="h-24 w-24 rounded-full bg-gray-200 flex items-center justify-center mb-3">
                                        <span className="text-2xl text-gray-500">
                                            {commonInfo?.personalInfo?.fullName?.charAt(0) || "V"}
                                        </span>
                                    </div>
                                )}
                                <h2 className="text-lg font-semibold text-gray-900 text-center">
                                    {commonInfo?.personalInfo?.fullName || "Vendor"}
                                </h2>
                                <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full mt-2">
                                    {role}
                                </span>
                            </div>
                        </div>

                        {/* Basic Info */}
                        <div className="bg-white rounded-lg shadow p-4">
                            <h3 className="text-sm font-semibold text-gray-900 mb-3 border-b border-gray-300 pb-2">Contact</h3>
                            <div className="space-y-2">
                                <InfoCompact label="Email" value={email} />
                                <InfoCompact label="Phone" value={phone} />
                            </div>
                        </div>

                        {/* Identity Info */}
                        <div className="bg-white rounded-lg shadow p-4">
                            <h3 className="text-sm font-semibold text-gray-900 mb-3 border-b border-gray-300 pb-2">Identity</h3>
                            <InfoCompact label="Primary ID" value={identityInformation?.primaryIdNo} />
                        </div>
                    </div>

                    {/* Middle Column */}
                    <div className="col-span-5 space-y-4">
                        {/* Shipping Address */}
                        <div className="bg-white rounded-lg shadow p-4">
                            <h3 className="text-sm font-semibold text-gray-900 mb-3 border-b border-gray-300 pb-2">Shipping Address</h3>
                            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                                <InfoCompact label="Contact" value={commonInfo?.contactInfo?.shippingAddress?.contactNo} />
                                <InfoCompact label="State" value={commonInfo?.contactInfo?.shippingAddress?.state} />
                                <InfoCompact label="City" value={commonInfo?.contactInfo?.shippingAddress?.city} />
                                <InfoCompact label="Zip Code" value={commonInfo?.contactInfo?.shippingAddress?.zip} />
                            </div>
                            <div className="mt-2">
                                <InfoCompact label="Address" value={commonInfo?.contactInfo?.shippingAddress?.address} />
                            </div>
                        </div>

                        {/* Financial Info */}
                        <div className="bg-white rounded-lg shadow p-4">
                            <h3 className="text-sm font-semibold text-gray-900 mb-3 border-b border-gray-300 pb-2">Financial Information</h3>
                            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                                <InfoCompact label="Tax Type" value={financialInfo?.taxType} />
                                <InfoCompact label="Tax No" value={financialInfo?.taxNo} />
                                <InfoCompact label="Bank Name" value={financialInfo?.accountDetails?.bankName} />
                                <InfoCompact label="Account Number" value={financialInfo?.accountDetails?.accountNumber} />
                            </div>
                            <div className="mt-2">
                                <InfoCompact label="Account Holder" value={financialInfo?.accountDetails?.accountHolderName} />
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Documents */}
                    <div className="col-span-4">
                        <div className="bg-white rounded-lg shadow p-4 h-full overflow-y-auto">
                            <h3 className="text-sm font-semibold text-gray-900 mb-3 border-b border-gray-300 pb-2 sticky top-0 bg-white">Identity Documents</h3>
                            {identityInformation?.identityDocuments?.length ? (
                                <div className="space-y-3">
                                    {identityInformation.identityDocuments.map((doc, index) => (
                                        <div key={index} className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                                            <div className="space-y-2 mb-3">
                                                <InfoCompact label="Type" value={doc.documentType} />
                                                <InfoCompact label="Number" value={doc.documentNumber} />
                                            </div>

                                            {doc.documentImages?.length && (
                                                <div className="flex gap-2 flex-wrap">
                                                    {doc.documentImages.map((img, i) => (
                                                        <img
                                                            key={i}
                                                            src={img}
                                                            alt="Document"
                                                            className="h-16 w-16 object-cover border-2 border-gray-200 rounded cursor-pointer hover:border-blue-400 transition-colors"
                                                            onClick={() => window.open(img, '_blank')}
                                                        />
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-gray-500 text-center py-8">No documents available</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function InfoCompact({ label, value }: { label: string; value?: any }) {
    return (
        <div>
            <p className="text-xs text-gray-500">{label}</p>
            <p className="text-sm text-gray-900 font-medium">
                {value || <span className="text-gray-400">N/A</span>}
            </p>
        </div>
    );
}

