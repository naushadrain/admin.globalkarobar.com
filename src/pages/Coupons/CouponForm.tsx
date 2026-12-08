import { useQueryClient } from "@tanstack/react-query";
import { useFormik } from "formik";
import { Ticket } from "lucide-react";
import Input from "../../components/Input";
import Modal from "../../components/Modal";
import Select from "../../components/Select";
import { ENDPOINT } from "../../constant/endpoint";
import type { IBaseProps, ICoupon } from "../../interface/global.interface";
import { useMutationHandler } from "../../services/mutation";
import { showSuccessToast } from "../../utils/toast";
import { COUPON_SCHEMA, validateWithZod, type CouponFormValues } from "../../validations/coupon.validation";


interface IProps extends IBaseProps {
    data?: ICoupon | null;
}

const toDateInput = (value?: string) => (value ? value.slice(0, 10) : '');
const toText = (value?: number) => (value === undefined || value === null ? '' : String(value));

export const CouponForm = ({ open, setOpen, title, data }: IProps) => {
    const queryClient = useQueryClient();
    const isEdit = title === "Edit";
    const mutation = useMutationHandler(
        isEdit ? `${ENDPOINT.coupon}/${data?._id}` : ENDPOINT.coupon,
        isEdit ? "PATCH" : "POST"
    );

    const formik = useFormik<Record<keyof CouponFormValues, string>>({
        initialValues: {
            code: isEdit ? data?.code || '' : '',
            discountValue: isEdit ? toText(data?.discountValue) : '',
            minimumPurchase: isEdit ? toText(data?.minimumPurchase) : '',
            startDate: isEdit ? toDateInput(data?.startDate) : '',
            endDate: isEdit ? toDateInput(data?.endDate) : '',
            maxUsage: isEdit ? toText(data?.maxUsage) : '',
            maxUsagePerUser: isEdit ? toText(data?.maxUsagePerUser) : '',
            isActive: isEdit ? String(data?.isActive ?? true) : 'true',
        },
        enableReinitialize: true,
        validate: validateWithZod(COUPON_SCHEMA),
        onSubmit: async (values) => {
            // Send the parsed values: numbers as numbers, code uppercased, isActive as boolean
            const payload = COUPON_SCHEMA.parse(values);
            const res: any = await mutation.mutateAsync(payload);
            if (res?.success) {
                showSuccessToast(isEdit ? "Updated successfully!" : "Added successfully!");
                handleClose();
                queryClient.invalidateQueries({ queryKey: [ENDPOINT.coupon] });
            }
        }
    });

    const { values, errors, touched, handleChange, handleBlur, handleSubmit } = formik;
    const fieldError = (field: keyof typeof values) => (touched[field] && errors[field]) || false;

    const handleClose = () => {
        formik.resetForm();
        setOpen(false);
    };

    return (
        <Modal
            isOpen={open}
            onClose={handleClose}
            title={`${isEdit ? "Edit" : "Add"} Coupon`}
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
                        form="coupon-form"
                        disabled={mutation.isPending}
                        className="flex items-center gap-2 rounded-md bg-[#f85606] px-5 py-2 text-sm font-medium text-white hover:bg-orange-600 disabled:opacity-60"
                    >
                        {mutation.isPending && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
                        {isEdit ? "Update Coupon" : "Create Coupon"}
                    </button>
                </div>
            }
        >
            <form
                id="coupon-form"
                noValidate
                onSubmit={(e) => {
                    e.preventDefault();
                    handleSubmit();
                }}
                className="no-number-spinner space-y-5"
            >
                {/* Live preview of the coupon */}
                <div className="flex items-center gap-4 rounded-xl border border-dashed border-orange-300 bg-orange-50/60 p-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f85606] text-white">
                        <Ticket size={24} />
                    </span>
                    <div className="min-w-0">
                        <p className="truncate text-lg font-bold tracking-wider text-gray-900">{values.code.trim().toUpperCase() || (isEdit ? "COUPON CODE" : "AUTO-GENERATED")}</p>
                        <p className="text-sm text-gray-600">
                            {values.discountValue ? `${values.discountValue}% off` : "Discount"}
                            {values.minimumPurchase ? ` on orders above Rs.${values.minimumPurchase}` : ""}
                            {values.startDate && values.endDate ? ` · ${values.startDate} to ${values.endDate}` : ""}
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
                    <Input
                        type="text"
                        label="Coupon Code"
                        name="code"
                        id="code"
                        value={values.code}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="Leave empty to auto-generate"
                        error={fieldError("code")}
                    />

                    <Input
                        type="number"
                        label="Discount Value (%)"
                        name="discountValue"
                        id="discountValue"
                        value={values.discountValue}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="1 - 100"
                        min={0}
                        max={100}
                        error={fieldError("discountValue")}
                        required
                    />

                    <Input
                        type="number"
                        label="Minimum Purchase (Rs.)"
                        name="minimumPurchase"
                        id="minimumPurchase"
                        value={values.minimumPurchase}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="0 for no minimum"
                        min={0}
                        error={fieldError("minimumPurchase")}
                        required
                    />

                    <Select
                        label="Status"
                        name="isActive"
                        id="isActive"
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

                    <Input
                        type="date"
                        label="Start Date"
                        name="startDate"
                        id="startDate"
                        value={values.startDate}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={fieldError("startDate")}
                        required
                    />

                    <Input
                        type="date"
                        label="End Date"
                        name="endDate"
                        id="endDate"
                        value={values.endDate}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={fieldError("endDate")}
                        required
                    />

                    <Input
                        type="number"
                        label="Max Uses"
                        name="maxUsage"
                        id="maxUsage"
                        value={values.maxUsage}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="Total times the coupon can be used"
                        min={1}
                        error={fieldError("maxUsage")}
                        required
                    />

                    <Input
                        type="number"
                        label="Max Uses Per User"
                        name="maxUsagePerUser"
                        id="maxUsagePerUser"
                        value={values.maxUsagePerUser}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="Times one user can use it"
                        min={1}
                        error={fieldError("maxUsagePerUser")}
                        required
                    />
                </div>
            </form>
        </Modal>
    );
};
