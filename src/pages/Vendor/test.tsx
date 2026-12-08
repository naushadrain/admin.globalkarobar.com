import { useQueryClient } from "@tanstack/react-query";
import { FieldArray, Form, FormikProvider, useFormik } from "formik";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Input from "../../components/Input";
import Select from "../../components/Select";
import SingleImageUpload from "../../components/SingleImageUploader";
import { ENDPOINT } from "../../constant/endpoint";
import type { IUser } from "../../interface/user.interface";
import { useMutationHandler } from "../../services/mutation";
import useFetchData from "../../services/query";
import { showSuccessToast } from "../../utils/toast";
import type { IOrganization } from "../../interface/organization.interface";




type IOrganizationForm = Omit<IOrganization, "_id" | "createdAt" | "updatedAt" | "createdBy" | "updatedBy" | "isActive" | "isDeleted">;

type IUserFormValues =
    Omit<
        IUser,
        | "_id"
        | "isDeleted"
        | "createdBy"
        | "updatedBy"
        | "createdAt"
        | "updatedAt"
        | "organizationInformation"
    > & {
        identityInformation: {
            primaryIdNo?: string;
            profileImage?: string;
            identityDocuments: {
                documentNumber: string;
                documentType: string;
                documentImages: string[];
            }[];
        };
        organizationInformation?: IOrganizationForm;
    };




export default function VendorForm() {
    const { id } = useParams();
    const queryClient = useQueryClient();
    const [profileImage, setProfileImage] = useState<string | null>(null);
    const isEdit = Boolean(id);
    const navigate = useNavigate();


    const getDefaultUserValues = (): IUserFormValues => ({
        isActive: false,
        email: "",
        password: "",
        phone: undefined,
        role: "" as any,
        isFeatured: false,
        commonInfo: {
            personalInfo: {
                fullName: "",
                dob: "",
                nationality: "",
                gender: 0,
            },
            contactInfo: {
                shippingAddress: {
                    contactNo: "",
                    address: "",
                    state: "",
                    city: "",
                    zip: 0,
                },
                residenceAddress: {
                    contactNo: "",
                    address: "",
                    state: "",
                    city: "",
                    zip: 0,
                },
            },
        },

        financialInfo: {
            clientType: "",
            taxType: "",
            taxNo: "",
            salary: undefined,
            accountDetails: {
                bankName: "",
                branchName: "",
                accountNumber: "",
                accountHolderName: "",
                IFSCCode: "",
            },
        },

        identityInformation: {
            primaryIdNo: "",
            profileImage: "",
            identityDocuments: [
                {
                    documentNumber: "",
                    documentType: "",
                    documentImages: [],
                },
            ],
        },
        organizationInformation: {
            organizationName: "",
            address: "",
            owner: "",
            contactNo: "",
            email: "",
            website: "",
            organizationLogo: "",
            responseTime: "",
            organizationType: "",
            yearOfExperience: 0,
            yearFounded: "",
            totalStaff: 0,
            PAN: "",
            establishedDate: "",
        }
    });
    const mapUserToFormValues = (user?: any): IUserFormValues => {
        const defaults = getDefaultUserValues();

        if (!user) return defaults;

        return {
            ...defaults,
            ...user,

            identityInformation: {
                primaryIdNo: user.identityInformation?.primaryIdNo || "",
                profileImage: user.identityInformation?.profileImage || "",

                identityDocuments:
                    user.identityInformation?.identityDocuments?.map((doc) => ({
                        documentNumber: doc.documentNumber || "",
                        documentType: doc.documentType || "",
                        documentImages: doc.documentImages || [],
                    })) || [
                        {
                            documentNumber: "",
                            documentType: "",
                            documentImages: [],
                        },
                    ],
            },

            organizationInformation: user.organization
                ? {
                    ...defaults.organizationInformation!,
                    ...user.organization,
                }
                : defaults.organizationInformation,
        };
    };



    const { data: user } = useFetchData<IUser>(
        ENDPOINT.users,
        `${ENDPOINT.users}/${id}`
    );

    const mutation = useMutationHandler(
        isEdit ? `${ENDPOINT.users}/${id}` : ENDPOINT.signup,
        isEdit ? "PATCH" : "POST"
    );

    const initialValues: IUserFormValues = mapUserToFormValues(user);

    const formik = useFormik<IUserFormValues>({
        initialValues,
        enableReinitialize: true,
        // validationSchema: USER_VALIDATION_SCHEMA,
        onSubmit: async (values) => {
            const payload = {
                ...values, identityInformation: {
                    ...values.identityInformation,
                    profileImage: profileImage,

                }
            };
            if (isEdit) {
                delete payload.password;
            }
            const res: any = await mutation.mutateAsync(payload);
            if (res?.success) {
                showSuccessToast(isEdit ? "Updated successfully!" : "Added successfully!");
                queryClient.invalidateQueries({ queryKey: [ENDPOINT.users] });
                navigate("/vendors");
                formik.resetForm();
            }
        },
    });


    const { values, handleChange, handleSubmit, isSubmitting, touched, errors } = formik;

    const handleDocImageChange = (
        e: React.ChangeEvent<HTMLInputElement>,
        index: number
    ) => {
        const files = e.target.files;
        if (!files) return;

        const docs = [...values.identityInformation.identityDocuments];

        const newImages = Array.from(files).map((file) =>
            URL.createObjectURL(file)
        );

        docs[index].documentImages = [
            ...(docs[index].documentImages || []),
            ...newImages,
        ];

        formik.setFieldValue("identityInformation.identityDocuments", docs);
    };

    const removeDocImage = (docIndex: number, imgIndex: number) => {
        const docs = [...values.identityInformation.identityDocuments];
        docs[docIndex].documentImages.splice(imgIndex, 1);

        formik.setFieldValue("identityInformation.identityDocuments", docs);
    };



    return (
        <div className="bg-gray-50 py-8 px-12">
            <h1 className="text-2xl font-semibold mb-6">
                {isEdit ? "Edit Vendor" : "Add Vendor"}
            </h1>

            <FormikProvider value={formik}>
                <Form onSubmit={handleSubmit}>

                    <div className="space-y-6 border border-gray-200 p-6">
                        <h1 className="text-2xl font-semibold mb-6">Organization Information</h1>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <Input
                                id="organizationName"
                                name="organizationInformation.organizationName"
                                label="Organization Name"
                                type="text"
                                value={values.organizationInformation?.organizationName}
                                onChange={handleChange}
                                placeholder="Organization Name"
                            />

                            <Input
                                id="address"
                                name="organizationInformation.address"
                                label="Address"
                                type="text"
                                value={values.organizationInformation?.address}
                                onChange={handleChange}
                                placeholder="Address"
                            />

                            <Input
                                id="owner"
                                name="organizationInformation.owner"
                                label="Owner"
                                type="text"
                                value={values.organizationInformation?.owner}
                                onChange={handleChange}
                                placeholder="Owner"

                            />

                            <Input
                                id="contactNo"
                                name="organizationInformation.contactNo"
                                label="Contact No"
                                type="text"
                                value={values.organizationInformation?.contactNo}
                                onChange={handleChange}
                                placeholder="Contact No"

                            />

                            <Input
                                id="email"
                                name="organizationInformation.email"
                                label="Email"
                                type="email"
                                value={values.organizationInformation?.email}
                                onChange={handleChange}
                                placeholder="Email"

                            />

                            <Input
                                id="website"
                                name="organizationInformation.website"
                                label="Website"
                                type="text"
                                value={values.organizationInformation?.website}
                                onChange={handleChange}
                                placeholder="Website"

                            />
                        </div>
                    </div>

                    <div className="space-y-6 border border-gray-200 p-6">
                        <h1 className="text-2xl font-semibold mb-6">Basic Information</h1>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <Input
                                id="email"
                                name="email"
                                label="Email"
                                type="email"
                                value={values.email}
                                onChange={handleChange}
                                placeholder="Email"
                                error={touched.email && errors.email}
                            />

                            {
                                !isEdit &&
                                <Input
                                    id="password"
                                    name="password"
                                    label="Password"
                                    type="password"
                                    value={values.password}
                                    onChange={handleChange}
                                    placeholder="Password"
                                    error={touched.password && errors.password}
                                />
                            }

                            <Input
                                id="phone"
                                name="phone"
                                label="Phone"
                                type="text"
                                value={values.phone}
                                onChange={handleChange}
                                placeholder="Phone"
                            // error={touched.phone && errors.phone}
                            />

                            <Select
                                id="role"
                                name="role"
                                label="Role"
                                value={values.role}
                                onChange={handleChange}
                                placeholder="Role"
                                options={
                                    [
                                        { value: "ADMIN", label: "Admin" },
                                        { value: "CUSTOMER", label: "Customer" },
                                        { value: "WHOLESALER", label: "Wholesaler" },
                                        { value: "RETAILER", label: "Retailer" },
                                    ]
                                }
                                error={errors.role}
                                touched={touched.role}
                            />

                            <Select
                                id="isFeatured"
                                name="isFeatured"
                                label="Featured"
                                value={values.isFeatured ? "true" : "false"}
                                onChange={handleChange}
                                placeholder="Featured"
                                options={[
                                    { value: "true", label: "Yes" },
                                    { value: "false", label: "No" },
                                ]}
                            />

                            <Select
                                id="isActive"
                                name="isActive"
                                label="Status"
                                value={values.isActive as any}
                                onChange={handleChange}
                                placeholder="Status"
                                options={[
                                    { value: "true", label: "Active" },
                                    { value: "false", label: "Inactive" },
                                ]}
                            />
                        </div>
                    </div>

                    <div className="space-y-6 border border-gray-200 p-6 my-4">
                        <h1 className="text-2xl font-semibold mb-6">Personal Information</h1>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <Input
                                id="fullName"
                                name="commonInfo.personalInfo.fullName"
                                label="Full Name"
                                type="text"
                                value={values?.commonInfo?.personalInfo?.fullName}
                                onChange={handleChange}
                                placeholder="Full Name"
                            />

                            <Input
                                id="dob"
                                name="commonInfo.personalInfo.dob"
                                label="Date of Birth"
                                type="date"
                                value={values?.commonInfo?.personalInfo?.dob}
                                onChange={handleChange}
                                placeholder="Date of Birth"
                            />

                            <Select
                                id="gender"
                                name="commonInfo.personalInfo.gender"
                                label="Gender"
                                value={values?.commonInfo?.personalInfo?.gender as any}
                                onChange={handleChange}
                                placeholder="Gender"
                                options={[
                                    { value: 0, label: "Male" },
                                    { value: 1, label: "Female" },
                                    { value: 2, label: "Other" },
                                ]}
                            />

                            <Select
                                id="nationality"
                                name="commonInfo.personalInfo.nationality"
                                label="Nationality"
                                value={values?.commonInfo?.personalInfo?.nationality as string}
                                onChange={handleChange}
                                placeholder="Nationality"
                                options={[
                                    { value: "NEPAL", label: "Nepal" },
                                    { value: "INDIA", label: "India" },
                                    { value: "CHINA", label: "China" },
                                ]}
                            />
                        </div>
                    </div>

                    <div className="space-y-6 border border-gray-200 p-6 my-4">
                        <h1 className="text-2xl font-semibold mb-6">Contact Information</h1>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <h2 className="text-lg font-semibold mb-2">Shipping Address</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <Input
                                        id="contactNo"
                                        name="commonInfo.contactInfo.shippingAddress.contactNo"
                                        label="Contact No"
                                        type="text"
                                        value={values?.commonInfo?.contactInfo?.shippingAddress?.contactNo}
                                        onChange={handleChange}
                                        placeholder="Contact No"
                                    />
                                    <Select
                                        id="state"
                                        name="commonInfo.contactInfo.shippingAddress.state"
                                        label="State"
                                        value={values?.commonInfo?.contactInfo?.shippingAddress?.state as any}
                                        onChange={handleChange}
                                        placeholder="State"
                                        options={[
                                            { value: "Koshi", label: "Koshi" },
                                            { value: "Madesh", label: "Madesh" },
                                            { value: "Bagmati", label: "Bagmati" },
                                            { value: "Gandaki", label: "Gandaki" },
                                            { value: "Lumbini", label: "Lumbini" },
                                            { value: "SudurPaschim", label: "SudurPaschim" },
                                            { value: "Karnali", label: "Karnali" }
                                        ]}
                                    />

                                    <Input
                                        id="city"
                                        name="commonInfo.contactInfo.shippingAddress.city"
                                        label="City"
                                        type="text"
                                        value={values?.commonInfo?.contactInfo?.shippingAddress?.city}
                                        onChange={handleChange}
                                        placeholder="City"
                                    />
                                    <Input
                                        id="zip"
                                        name="commonInfo.contactInfo.shippingAddress.zip"
                                        label="Zip"
                                        type="number"
                                        value={values?.commonInfo?.contactInfo?.shippingAddress?.zip}
                                        onChange={handleChange}
                                        placeholder="Zip"
                                    />
                                    <Input
                                        id="address"
                                        name="commonInfo.contactInfo.shippingAddress.address"
                                        label="Shipping Address"
                                        type="text"
                                        value={values?.commonInfo?.contactInfo?.shippingAddress?.address}
                                        onChange={handleChange}
                                        placeholder="Shipping Address"
                                    />
                                </div>
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold mb-2">ResidenceAddress Address</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <Input
                                        id="contactNo"
                                        name="commonInfo.contactInfo.residenceAddress.contactNo"
                                        label="Contact No"
                                        type="text"
                                        value={values?.commonInfo?.contactInfo?.residenceAddress?.contactNo}
                                        onChange={handleChange}
                                        placeholder="Contact No"
                                    />


                                    <Select
                                        id="state"
                                        name="commonInfo.contactInfo.residenceAddress.state"
                                        label="State"
                                        value={values?.commonInfo?.contactInfo?.residenceAddress?.state as any}
                                        onChange={handleChange}
                                        placeholder="State"
                                        options={[
                                            { value: "Koshi", label: "Koshi" },
                                            { value: "Madesh", label: "Madesh" },
                                            { value: "Bagmati", label: "Bagmati" },
                                            { value: "Gandaki", label: "Gandaki" },
                                            { value: "Lumbini", label: "Lumbini" },
                                            { value: "SudurPaschim", label: "SudurPaschim" },
                                            { value: "Karnali", label: "Karnali" }
                                        ]}
                                    />

                                    <Input
                                        id="city"
                                        name="commonInfo.contactInfo.residenceAddress.city"
                                        label="City"
                                        type="text"
                                        value={values?.commonInfo?.contactInfo?.residenceAddress?.city}
                                        onChange={handleChange}
                                        placeholder="City"
                                    />
                                    <Input
                                        id="zip"
                                        name="commonInfo.contactInfo.residenceAddress.zip"
                                        label="Zip"
                                        type="number"
                                        value={values?.commonInfo?.contactInfo?.residenceAddress?.zip}
                                        onChange={handleChange}
                                        placeholder="Zip"
                                    />


                                    <Input
                                        id="residenceAddress"
                                        name="commonInfo.contactInfo.residenceAddress.address"
                                        label="Shipping Address"
                                        type="text"
                                        value={values?.commonInfo?.contactInfo?.residenceAddress?.address}
                                        onChange={handleChange}
                                        placeholder="Shipping Address"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6 border border-gray-200 p-6 my-4">
                        <h1 className="text-2xl font-semibold mb-6">Financial Information</h1>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <Select
                                id="accountType"
                                name="financialInfo.taxType"
                                label="Account Type"
                                value={values?.financialInfo?.taxType as string}
                                onChange={handleChange}
                                placeholder="Account Type"
                                options={[
                                    { value: "PAN", label: "PAN" },
                                    { value: "VAT", label: "VAT" }
                                ]}
                            />

                            <Input
                                id="taxNo"
                                name="financialInfo.taxNo"
                                label="Tax No"
                                type="text"
                                value={values?.financialInfo?.taxNo}
                                onChange={handleChange}
                                placeholder="Tax No"
                            />

                            <Input
                                id="accountNo"
                                name="financialInfo.accountDetails.accountNumber"
                                label="Account No"
                                type="text"
                                value={values?.financialInfo?.accountDetails?.accountNumber}
                                onChange={handleChange}
                                placeholder="Account No"
                            />

                            <Input
                                id="bankName"
                                name="financialInfo.accountDetails.bankName"
                                label="Bank Name"
                                type="text"
                                value={values?.financialInfo?.accountDetails?.bankName}
                                onChange={handleChange}
                                placeholder="Bank Name"
                            />

                            <Input
                                id="branchName"
                                name="financialInfo.accountDetails.branchName"
                                label="Branch Name"
                                type="text"
                                value={values?.financialInfo?.accountDetails?.branchName}
                                onChange={handleChange}
                                placeholder="Branch Name"
                            />

                            <Input
                                id="accountHolderName"
                                name="financialInfo.accountDetails.accountHolderName"
                                label="Account Holder Name"
                                type="text"
                                value={values?.financialInfo?.accountDetails?.accountHolderName}
                                onChange={handleChange}
                                placeholder="Account Holder Name"
                            />

                            <Input
                                id="ifscCode"
                                name="financialInfo.accountDetails.ifscCode"
                                label="IFSC Code"
                                type="text"
                                value={values?.financialInfo?.accountDetails?.IFSCCode}
                                onChange={handleChange}
                                placeholder="IFSC Code"
                            />
                        </div>
                    </div>

                    <div className="space-y-6 border border-gray-200 p-6 my-y">
                        <h1 className="text-2xl font-semibold mb-6">Identity Information</h1>
                        <h2 className="text-xl font-semibold mt-6">Identity Documents</h2>

                        <FieldArray name="identityInformation.identityDocuments">
                            {({ push, remove }) => (
                                <div className="space-y-6">
                                    {values?.identityInformation?.identityDocuments?.map((doc, index) => (
                                        <div
                                            key={index}
                                            className="border p-4 rounded-md bg-white relative"
                                        >
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                                <Input
                                                    id={`identityInformation.identityDocuments.${index}.documentNumber`}
                                                    label="Document Number"
                                                    name={`identityInformation.identityDocuments.${index}.documentNumber`}
                                                    value={doc.documentNumber}
                                                    onChange={handleChange}
                                                    placeholder="Enter document number"
                                                />

                                                <Select
                                                    id={`identityInformation.identityDocuments.${index}.documentType`}
                                                    label="Document Type"
                                                    name={`identityInformation.identityDocuments.${index}.documentType`}
                                                    value={doc.documentType as string}
                                                    onChange={handleChange}
                                                    placeholder="Select document type"
                                                    options={[
                                                        { label: "Citizenship", value: "CITIZENSHIP" },
                                                        { label: "PAN", value: "PAN" },
                                                        { label: "Passport", value: "PASSPORT" },
                                                        { label: "Driving License", value: "DL" },
                                                    ]}
                                                />

                                                {/* Images Upload (multiple) */}
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">
                                                        Document Images
                                                    </label>

                                                    <div className="flex flex-wrap gap-3">
                                                        {doc.documentImages?.map((img, imgIndex) => (
                                                            <div
                                                                key={imgIndex}
                                                                className="relative w-24 h-24 border rounded overflow-hidden"
                                                            >
                                                                <img
                                                                    src={img}
                                                                    className="w-full h-full object-cover"
                                                                />

                                                                <button
                                                                    type="button"
                                                                    onClick={() => removeDocImage(index, imgIndex)}
                                                                    className="absolute top-1 right-1 bg-red-600 text-white text-xs px-1 rounded"
                                                                >
                                                                    ✕
                                                                </button>
                                                            </div>
                                                        ))}

                                                        {/* Upload Box */}
                                                        <label className="cursor-pointer w-24 h-24 border-2 border-dashed rounded flex flex-col items-center justify-center text-xs text-gray-400 hover:border-orange-500">
                                                            + Add
                                                            <input
                                                                type="file"
                                                                accept="image/*"
                                                                multiple
                                                                hidden
                                                                onChange={(e) => handleDocImageChange(e, index)}
                                                            />
                                                        </label>
                                                    </div>
                                                </div>


                                            </div>

                                            {/* Remove Button */}
                                            {values?.identityInformation?.identityDocuments?.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => remove(index)}
                                                    className="absolute top-2 right-2 text-red-500 text-sm"
                                                >
                                                    ✕ Remove
                                                </button>
                                            )}
                                        </div>
                                    ))}

                                    {/* Add Button */}
                                    <button
                                        type="button"
                                        onClick={() =>
                                            push({
                                                documentNumber: "",
                                                documentType: "",
                                                documentImages: [],
                                            })
                                        }
                                        className="bg-orange-600 text-white px-4 py-2 rounded-md"
                                    >
                                        + Add Another Document
                                    </button>
                                </div>
                            )}
                        </FieldArray>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <SingleImageUpload
                                setImage={setProfileImage}

                                title="Profile Image"
                                previewImage={user?.identityInformation?.profileImage}
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-4">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-[#f85606]  text-white py-2 px-4 rounded-md"
                        >
                            {isSubmitting ? "Saving..." : "Save"}
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 px-4 rounded-md ml-2"
                        >
                            Cancel
                        </button>
                    </div>
                </Form>
            </FormikProvider>
        </div>
    );
}
