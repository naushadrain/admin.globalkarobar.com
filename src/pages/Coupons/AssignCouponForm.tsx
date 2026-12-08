import { useQueryClient } from "@tanstack/react-query";
import { useFormik } from "formik";
import { Ticket, UserRound } from "lucide-react";
import { useState } from "react";
import Input from "../../components/Input";
import Modal from "../../components/Modal";
import Select from "../../components/Select";
import { USER_ROLE } from "../../constant/constant";
import { ENDPOINT } from "../../constant/endpoint";
import type { IAssignedCoupon, IBaseProps, ICommonResponse, ICoupon } from "../../interface/global.interface";
import type { IUser, IUserResp } from "../../interface/user.interface";
import { useMutationHandler } from "../../services/mutation";
import useFetchData from "../../services/query";
import { showSuccessToast } from "../../utils/toast";
import { ASSIGN_COUPON_SCHEMA, validateWithZod, type AssignCouponFormValues } from "../../validations/coupon.validation";


interface IProps extends IBaseProps {
    data?: IAssignedCoupon | null;
}

const ROLE_OPTIONS = [
    { label: "Retailer", value: USER_ROLE.RETAILER },
    { label: "Wholesaler", value: USER_ROLE.WHOLESALER },
    { label: "Manufacturer", value: USER_ROLE.MANUFACTURER },
    { label: "Importer", value: USER_ROLE.IMPORTER },
];

const getId = (value: unknown) =>
    typeof value === "string" ? value : (value as { _id?: string } | undefined)?._id || '';

const toDateInput = (value?: string) => (value ? value.slice(0, 10) : '');

export const AssignCouponForm = ({ open, setOpen, title, data }: IProps) => {
    const queryClient = useQueryClient();
    const isEdit = title === "Edit";
    const [role, setRole] = useState<string>(USER_ROLE.RETAILER);

    const { data: coupons } = useFetchData<ICommonResponse<ICoupon>>(ENDPOINT.coupon, `${ENDPOINT.coupon}?page=1&limit=100`);
    const { data: users } = useFetchData<IUserResp>(ENDPOINT.users, `${ENDPOINT.users}?role=${role}&isActive=true&page=1&limit=100`);

    const mutation = useMutationHandler(
        isEdit ? `${ENDPOINT.couponsList}/${data?._id}` : ENDPOINT.couponsList,
        isEdit ? "PATCH" : "POST"
    );

    const availableCoupons = (coupons?.data || []).filter((coupon: ICoupon) => coupon.isActive || coupon._id === getId(data?.coupon));
    const couponOptions = availableCoupons.map((coupon: ICoupon) => ({ label: `${coupon.code} (${coupon.discountValue ?? 0}%)`, value: coupon._id }));

    const userList = users?.users || [];
    const userLabel = (user: IUser) => user.commonInfo?.personalInfo?.fullName ? `${user.commonInfo.personalInfo.fullName} - ${user.email}` : user.email;
    const userOptions = userList.map((user: IUser) => ({ label: userLabel(user), value: user._id }));
    // Keep the currently assigned user selectable while editing even if they are not in the role list
    const assignedUser = isEdit && data?.user && typeof data.user !== "string" ? data.user : null;
    if (assignedUser && !userOptions.some(option => option.value === assignedUser._id)) {
        userOptions.unshift({ label: assignedUser.name || assignedUser.email || assignedUser._id, value: assignedUser._id });
    }

    const formik = useFormik<Record<keyof AssignCouponFormValues, string>>({
        initialValues: {
            coupon: isEdit ? getId(data?.coupon) : '',
            user: isEdit ? getId(data?.user) : '',
            date: isEdit ? toDateInput(data?.date) : '',
            maxUsage: isEdit ? String(data?.maxUsage ?? '') : '',
            isActive: isEdit ? String(data?.isActive ?? true) : 'true',
        },
        enableReinitialize: true,
        validate: validateWithZod(ASSIGN_COUPON_SCHEMA),
        onSubmit: async (values) => {
            // Send the parsed values: maxUsage as a number, isActive as boolean, empty date left out
            const payload = ASSIGN_COUPON_SCHEMA.parse(values);
            const res: any = await mutation.mutateAsync(payload);
            if (res?.success) {
                showSuccessToast(isEdit ? "Updated successfully!" : "Coupon assigned successfully!");
                handleClose();
                queryClient.invalidateQueries({ queryKey: [ENDPOINT.couponsList] });
            }
        }
    });

    const { values, errors, touched, handleChange, handleBlur, handleSubmit } = formik;
    const fieldError = (field: keyof typeof values) => (touched[field] && errors[field]) || false;

    const handleClose = () => {
        formik.resetForm();
        setOpen(false);
    };

    // Preview of what is being assigned
    const selectedCoupon = availableCoupons.find(coupon => coupon._id === values.coupon)
        || (isEdit && typeof data?.coupon !== "string" && data?.coupon?._id === values.coupon ? data.coupon : undefined);
    const selectedUserLabel = userOptions.find(option => option.value === values.user)?.label;

    return (
        <Modal
            isOpen={open}
            onClose={handleClose}
            title={isEdit ? "Edit Assigned Coupon" : "Assign Coupon"}
            size="xl"
            closeOnOverlayClick={!mutation.isPending}
            footerContent={
                <div className="flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={mutation.isPending}
                        className="rounded-md border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="assign-coupon-form"
                        disabled={mutation.isPending}
                        className="flex items-center gap-2 rounded-md bg-[#f85606] px-5 py-2 text-sm font-medium text-white hover:bg-orange-600 disabled:opacity-60"
                    >
                        {mutation.isPending && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
                        {isEdit ? "Update Assignment" : "Assign Coupon"}
                    </button>
                </div>
            }
        >
            <form
                id="assign-coupon-form"
                noValidate
                onSubmit={(e) => {
                    e.preventDefault();
                    handleSubmit();
                }}
                className="no-number-spinner space-y-5"
            >
                {/* Live preview of the assignment */}
                <div className="flex flex-col gap-4 rounded-xl border border-dashed border-orange-300 bg-orange-50/60 p-4 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-4">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f85606] text-white">
                            <Ticket size={24} />
                        </span>
                        <div className="min-w-0">
                            <p className="truncate text-lg font-bold tracking-wider text-gray-900">{selectedCoupon?.code || "SELECT A COUPON"}</p>
                            <p className="text-sm text-gray-600">
                                {selectedCoupon
                                    ? `${selectedCoupon.discountValue ?? 0}% off${selectedCoupon.minimumPurchase ? ` above Rs.${selectedCoupon.minimumPurchase}` : ""}${selectedCoupon.endDate ? ` · until ${toDateInput(selectedCoupon.endDate)}` : ""}`
                                    : "Discount details appear here"}
                            </p>
                        </div>
                    </div>
                    <div className="flex min-w-0 items-center gap-3 rounded-lg bg-white/80 px-3 py-2 sm:max-w-[45%]">
                        <UserRound size={18} className="shrink-0 text-gray-400" />
                        <span className="truncate text-sm text-gray-700">{selectedUserLabel || "No user selected"}</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
                    <Select
                        label="Coupon"
                        id="coupon"
                        name="coupon"
                        value={values.coupon}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        options={couponOptions}
                        placeholder={couponOptions.length ? "Select coupon" : "No active coupons"}
                        error={errors.coupon}
                        touched={touched.coupon}
                        required
                    />

                    <Select
                        label="User Type"
                        id="role"
                        name="role"
                        value={role}
                        onChange={(e) => {
                            setRole(e.target.value);
                            formik.setFieldValue("user", '');
                        }}
                        options={ROLE_OPTIONS}
                    />

                    <Select
                        label="User"
                        id="user"
                        name="user"
                        value={values.user}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        options={userOptions}
                        placeholder={userOptions.length ? "Select user" : "No active users of this type"}
                        error={errors.user}
                        touched={touched.user}
                        required
                    />

                    <Input
                        type="date"
                        label="Date"
                        name="date"
                        id="date"
                        value={values.date}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={fieldError("date")}
                    />

                    <Input
                        type="number"
                        label="Max Uses"
                        name="maxUsage"
                        id="maxUsage"
                        value={values.maxUsage}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="Times this user can use the coupon"
                        min={0}
                        error={fieldError("maxUsage")}
                        required
                    />

                    <Select
                        label="Status"
                        id="isActive"
                        name="isActive"
                        value={values.isActive}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        options={[
                            { label: "Active", value: 'true' },
                            { label: "Inactive", value: 'false' },
                        ]}
                        error={errors.isActive}
                        touched={touched.isActive}
                        required
                    />
                </div>
            </form>
        </Modal>
    );
};
