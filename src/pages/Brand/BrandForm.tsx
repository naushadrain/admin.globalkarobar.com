import { useQueryClient } from "@tanstack/react-query";
import type { IBrand } from "../../interface/brand.interface";
import type { IBaseProps } from "../../interface/global.interface";
import { useMutationHandler } from "../../services/mutation";
import { ENDPOINT } from "../../constant/endpoint";
import { useFormik } from "formik";
import { useState } from "react";
import { showSuccessToast } from "../../utils/toast";
import DialogBox from "../../components/DialogBox";
import Input from "../../components/Input";
import Select from "../../components/Select";
import SingleImageUpload from "../../components/SingleImageUploader";
import { BRAND_VALIDATION_SCHEMA } from "../../validations/global.validation";


interface IProps extends IBaseProps {
    data?: IBrand | null
}

export const BrandForm = ({ open, setOpen, title, data }: IProps) => {

    const queryClient = useQueryClient();
    const [logo, setLogo] = useState<string | null>(null);
    const isEdit = title === "Edit";

    const mutation = useMutationHandler(
        isEdit ? `${ENDPOINT.brand}/${data?._id}` : ENDPOINT.brand,
        isEdit ? "PATCH" : "POST"
    );

    const formik = useFormik({
        initialValues: {
            name: title === "Add" ? '' : data?.name || '',
            isActive: title === "Add" ? true : data?.isActive || false,
        },
        validationSchema:BRAND_VALIDATION_SCHEMA,
        enableReinitialize: true,
        onSubmit: async (values) => {
            const payload = { ...values, logo: logo };

            const res: any = await mutation.mutateAsync(payload);
            if (res?.success) {
                showSuccessToast(isEdit ? "Updated successfully!" : "Added successfully!");
                setOpen(false);
                queryClient.invalidateQueries({ queryKey: [ENDPOINT.brand] });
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
            <div className="grid grid-cols-1 gap-4">

                <Input
                    label="Name"
                    name="name"
                    type="text"
                    value={values.name}
                    onChange={handleChange}
                    id="name"
                    placeholder="Enter name"
                    error={formik.touched.name && formik.errors.name}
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
                    setImage={setLogo}
                    title={"Brand Logo"}
                    open={isEdit}
                    previewImage={data?.logo}
                />
            </div>

        </DialogBox>
    )
}