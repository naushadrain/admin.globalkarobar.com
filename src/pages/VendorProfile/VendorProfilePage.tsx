import { Link } from "react-router-dom";
import { ENDPOINT } from "../../constant/endpoint";
import type { IUser } from "../../interface/user.interface";
import useFetchData from "../../services/query";

export default function MyProfilePage() {
    const { data: vendorData, isLoading } = useFetchData<IUser>(ENDPOINT.profile, `${ENDPOINT.profile}`);
    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="text-center">
                    <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent mb-4"></div>
                    <p className="text-gray-600">Loading vendor details...</p>
                </div>
            </div>
        );
    }
    if (!vendorData) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="text-center">
                    <p className="text-gray-600 text-lg">No vendor data found.</p>
                </div>
            </div>
        );
    }
    const {
        email,
        phone,
        role,
        isFeatured,
        commonInfo,
        financialInfo,
        identityInformation,
        organizationInformation
    } = vendorData;

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-6xl mx-auto p-6 space-y-6">
                {/* ===== Header ===== */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
                            <p className="text-gray-500 mt-1">Organization: {organizationInformation?.organizationName}</p>
                        </div>
                        <div>
                            <Link to={`/kyc-form/${vendorData._id}`}>
                                <button className="cursor-pointer bg-orange-500 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded">
                                    Edit Profile
                                </button>
                            </Link>
                        </div>
                    </div>
                </div>
                {/* ===== Basic Info ===== */}
                <Section title="Basic Information">
                    <Info label="Email" value={email} />
                    <Info label="Phone" value={phone} />
                    <Info label="Role" value={role} />
                    <Info label="Featured" value={isFeatured ? "Yes" : "No"} />
                </Section>

                {/* ===== Personal Info ===== */}
                <Section title="Personal Information">
                    <Info
                        label="Full Name"
                        value={commonInfo?.personalInfo?.fullName}
                    />
                    <Info
                        label="Nationality"
                        value={commonInfo?.personalInfo?.nationality}
                    />
                </Section>


                {/* ===== Financial Info ===== */}
                <Section title="Other Information">
                    <Info label="Tax Type" value={financialInfo?.taxType} />
                    <Info label="Tax No" value={financialInfo?.taxNo} />
                    <Info
                        label="Bank Name"
                        value={financialInfo?.accountDetails?.bankName}
                    />
                    <Info
                        label="Account Number"
                        value={financialInfo?.accountDetails?.accountNumber}
                    />
                    <Info
                        label="Account Holder"
                        value={financialInfo?.accountDetails?.accountHolderName}
                    />
                </Section>

                <Section title="Identity Information">
                    <Info
                        label="Primary ID No"
                        value={identityInformation?.primaryIdNo}
                    />

                    {identityInformation?.profileImage && (
                        <div className="md:col-span-2">
                            <p className="text-sm font-medium text-gray-700 mb-2">Profile Image</p>
                            <img
                                src={identityInformation.profileImage}
                                alt="Profile"
                                className="h-32 w-32 rounded-lg border-2 border-gray-200 object-cover shadow-sm"
                            />
                        </div>
                    )}

                    {identityInformation?.identityDocuments?.length ? (
                        <div className="md:col-span-2 mt-4">
                            <p className="text-sm font-medium text-gray-700 mb-3">
                                Identity Documents
                            </p>
                            <div className="space-y-3">
                                {identityInformation.identityDocuments.map((doc, index) => (
                                    <div
                                        key={index}
                                        className="bg-gray-50 border border-gray-200 rounded-lg p-4"
                                    >
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                                            <Info label="Document Type" value={doc.documentType} />
                                            <Info label="Document Number" value={doc.documentNumber} />
                                        </div>

                                        {doc.documentImages?.length && (
                                            <div className="flex gap-3 flex-wrap">
                                                {doc.documentImages.map((img, i) => (
                                                    <img
                                                        key={i}
                                                        src={img}
                                                        alt="Document"
                                                        className="h-20 w-20 object-cover border-2 border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : null}
                </Section>
            </div>
        </div>
    );
}

/* =======================
   Small Reusable UI
======================= */

function Section({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-5 pb-3 border-b border-gray-200">
                {title}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {children}
            </div>
        </div>
    );
}

function Info({
    label,
    value,
}: {
    label: string;
    value?: string | number | null;
}) {
    return (
        <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                {label}
            </p>
            <p className="text-base font-medium text-gray-900">
                {value !== undefined && value !== null && value !== ""
                    ? value
                    : <span className="text-gray-400">-</span>}
            </p>
        </div>
    );
}
