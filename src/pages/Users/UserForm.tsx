import { useQueryClient } from "@tanstack/react-query";
import { Form, FormikProvider, useFormik } from "formik";
import { useNavigate, useParams } from "react-router-dom";
import Input from "../../components/Input";
import Select from "../../components/Select";
import { ENDPOINT } from "../../constant/endpoint";
import type { IOrganization } from "../../interface/organization.interface";
import type { IUser } from "../../interface/user.interface";
import { useMutationHandler } from "../../services/mutation";
import useFetchData from "../../services/query";
import { showSuccessToast } from "../../utils/toast";
import { USER_ROLE } from "../../constant/constant";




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
        | "identityInformation"
    > & {
        organizationInformation?: IOrganizationForm;
    };




export default function UserForm() {
    const { id } = useParams();
    const queryClient = useQueryClient();
    const isEdit = Boolean(id);
    const navigate = useNavigate();


    const getDefaultUserValues = (): IUserFormValues => ({
        isActive: false,
        email: "",
        password: "",
        phone: undefined,
        role: "" as any,
        commonInfo: {
            personalInfo: {
                fullName: "",
                nationality: "",
            },
        },
    });
    const mapUserToFormValues = (user?: any): IUserFormValues => {
        const defaults = getDefaultUserValues();

        if (!user) return defaults;

        return {
            ...defaults,
            ...user,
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
        onSubmit: async (values) => {
            const payload = {
                ...values
            };
            const res: any = await mutation.mutateAsync(payload);
            if (res?.success) {
                showSuccessToast(isEdit ? "Updated successfully!" : "Added successfully!");
                queryClient.invalidateQueries({ queryKey: [ENDPOINT.users] });
                // Navigate back
                window.history.back();
                formik.resetForm();
            }
        },
    });


    const { values, handleChange, handleSubmit, isSubmitting, touched, errors } = formik;



    return (
        <div className="bg-gray-50 py-8 px-12">
            <h1 className="text-2xl font-semibold mb-6">
                {isEdit ? "Edit User" : "Add User"}
            </h1>

            <FormikProvider value={formik}>
                <Form onSubmit={handleSubmit}>


                    <div className="space-y-6 border border-gray-200 p-6">
                        <h1 className="text-2xl font-semibold mb-6">Basic Information</h1>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <Input
                                id="organizationName"
                                name="organizationInformation.organizationName"
                                label="Organization Name"
                                type="text"
                                value={values.organizationInformation?.organizationName}
                                onChange={handleChange}
                                placeholder="Organization Name"
                                required
                            />
                            <Input
                                id="email"
                                name="email"
                                label="Email"
                                type="email"
                                value={values.email}
                                onChange={handleChange}
                                placeholder="Email"
                                error={touched.email && errors.email}
                                required
                            />
                            <Input
                                id="fullName"
                                name="commonInfo.personalInfo.fullName"
                                label="Full Name"
                                type="text"
                                value={values?.commonInfo?.personalInfo?.fullName}
                                onChange={handleChange}
                                placeholder="Your Personal Full Name"
                                required
                            />

                            <Input
                                id="password"
                                name="password"
                                label="Password"
                                type="password"
                                value={values.password}
                                onChange={handleChange}
                                placeholder="Password"
                                required
                            />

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
                                        { value: USER_ROLE.ADMIN, label: "Admin" },
                                        { value: USER_ROLE.MANUFACTURER, label: "Manufacturer" },
                                        { value: USER_ROLE.WHOLESALER, label: "Wholesaler" },
                                        { value: USER_ROLE.RETAILER, label: "Retailer" },
                                        { value: USER_ROLE.IMPORTER, label: "Importer" },
                                    ]
                                }
                                error={errors.role}
                                touched={touched.role}
                                required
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


                    <div className="flex justify-end gap-4">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-[#f85606] cursor-pointer text-white py-2 px-4 rounded-md"
                        >
                            {isSubmitting ? "Saving..." : "Save"}
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="bg-gray-300 cursor-pointer hover:bg-gray-400 text-gray-800 py-2 px-4 rounded-md ml-2"
                        >
                            Cancel
                        </button>
                    </div>
                </Form>
            </FormikProvider>
        </div>
    );
}
