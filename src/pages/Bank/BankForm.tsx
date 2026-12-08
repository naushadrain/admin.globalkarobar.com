import { useQueryClient } from "@tanstack/react-query";
import { useFormik } from "formik";
import { useState } from "react";
import DialogBox from "../../components/DialogBox";
import Input from "../../components/Input";
import Select from "../../components/Select";
import SingleImageUpload from "../../components/SingleImageUploader";
import { ENDPOINT } from "../../constant/endpoint";
import type { IBaseProps } from "../../interface/global.interface";
import type { IBank } from "../../interface/inventory.interface";
import { useMutationHandler } from "../../services/mutation";
import { showErrorToast, showSuccessToast } from "../../utils/toast";
import { BANK_VALIDATION_SCHEMA } from "../../validations/global.validation";
import { deactivateOtherBanks } from "./deactivateOtherBanks";


interface IProps extends IBaseProps {
    data?: IBank | null
}

export const BankForm = ({ open, setOpen, title, data }: IProps) => {

    const queryClient = useQueryClient();
    const [bankQR, setBankQr] = useState<string | null>(null);
    const isEdit = title === "Edit";

    const mutation = useMutationHandler(
        isEdit ? `${ENDPOINT.bank}/${data?._id}` : ENDPOINT.bank,
        isEdit ? "PATCH" : "POST"
    );

    const formik = useFormik({
        initialValues: {
            bankName: title === "Add" ? '' : data?.bankName || '',
            bankBranch: title === "Add" ? '' : data?.bankBranch || '',
            accountHolderName: title === "Add" ? '' : data?.accountHolderName || '',
            registeredNumber: title === "Add" ? '' : data?.registeredNumber || '',
            accountNumber: title === "Add" ? '' : data?.accountNumber || '',
            isActive: title === "Add" ? true : data?.isActive || false,
        },
        validationSchema: BANK_VALIDATION_SCHEMA,
        enableReinitialize: true,
        onSubmit: async (values) => {
            if(!bankQR) return showErrorToast("Bank QR is required!");
            const payload = { ...values, bankQR: bankQR };
            const res: any = await mutation.mutateAsync(payload);
            if (res?.success) {
                const savedId = isEdit ? data?._id : res?.data?._id;
                if (String(values.isActive) === "true" && savedId) {
                    try {
                        await deactivateOtherBanks(savedId);
                    } catch (error) {
                        console.error("Failed to deactivate other banks", error);
                        showErrorToast("Saved, but failed to deactivate other banks");
                    }
                }
                showSuccessToast(isEdit ? "Updated successfully!" : "Added successfully!");
                setOpen(false);
                queryClient.invalidateQueries({ queryKey: [ENDPOINT.bank] });
                formik.resetForm();
            }
        }
    });

    const { values, handleChange, handleSubmit } = formik;
    return (
        <DialogBox
            open={open}
            setOpen={setOpen}
            title={title}
            handleSubmit={handleSubmit}
            resetForm={formik.resetForm}
            isLoading={mutation.isPending}
        >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <Input
                    label="Bank Name"
                    name="bankName"
                    type="text"
                    value={values.bankName}
                    onChange={handleChange}
                    id="name"
                    placeholder="Enter Bank Name"
                    error={formik.touched.bankName && formik.errors.bankName}
                    required
                />

                <Input
                    label="Bank Branch"
                    name="bankBranch"
                    type="text"
                    value={values.bankBranch}
                    onChange={handleChange}
                    id="name"
                    placeholder="Enter Bank Branch"
                    error={formik.touched.bankBranch && formik.errors.bankBranch}
                    required
                />

                <Input
                    label="Account Holder Name"
                    name="accountHolderName"
                    type="text"
                    value={values.accountHolderName}
                    onChange={handleChange}
                    id="name"
                    placeholder="Enter Account Holder Name"
                    error={formik.touched.accountHolderName && formik.errors.accountHolderName}
                    required
                />
                <Input
                    label="Account Number"
                    name="accountNumber"
                    type="text"
                    value={values.accountNumber}
                    onChange={handleChange}
                    id="name"
                    placeholder="Enter Account Number Name"
                    error={formik.touched.accountNumber && formik.errors.accountNumber}
                    required
                />

                <Input
                    label="Registered Number"
                    name="registeredNumber"
                    type="text"
                    value={values.registeredNumber}
                    onChange={handleChange}
                    id="name"
                    placeholder="Enter Registered Number"
                    error={formik.touched.registeredNumber && formik.errors.registeredNumber}
                    required
                />

                <Select
                    label="Status"
                    name="isActive"
                    value={String(values.isActive)}
                    onChange={handleChange}
                    id="isActive"
                    options={
                        [{ value: "true", label: "Active" }, { value: "false", label: "Inactive" }]
                    }
                    required
                />

                <SingleImageUpload
                    setImage={setBankQr}
                    title={"Bank QR"}
                    open={isEdit}
                    previewImage={data?.bankQR}
                />
            </div>

        </DialogBox>
    )
}