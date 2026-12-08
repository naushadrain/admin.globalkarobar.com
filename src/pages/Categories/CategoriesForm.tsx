import { useQueryClient } from "@tanstack/react-query";
import { useFormik } from "formik";
import DialogBox from "../../components/DialogBox";
import Input from "../../components/Input";
import { ENDPOINT } from "../../constant/endpoint";
import type { ICategory } from "../../interface/category.interface";
import type { IBaseProps } from "../../interface/global.interface";
import { useMutationHandler } from "../../services/mutation";
import { showSuccessToast } from "../../utils/toast";
import { useState } from "react";
import SingleImageUpload from "../../components/SingleImageUploader";
import { CATEGORY_VALIDATION_SCHEMA } from "../../validations/global.validation";



interface IProps extends IBaseProps {
    data?: ICategory | null;
}

export const CategoriesForm = ({ open, setOpen, title, data }: IProps) => {
    const queryClient = useQueryClient();
    const [logo, setLogo] = useState<string | null>(null);
    const isEdit = title === "Edit";
    const mutation = useMutationHandler(
        isEdit ? `${ENDPOINT.category}/${data?._id}` : ENDPOINT.category,
        isEdit ? "PATCH" : "POST"
    );
    const formik = useFormik({
        initialValues: {
            name: title === "Add" ? '' : data?.name || '',
            details: title === "Add" ? '' : data?.details || '',
        },
        validationSchema: CATEGORY_VALIDATION_SCHEMA, 
        enableReinitialize:true,
        onSubmit: async (values) => {
            const payload = { ...values, logo };
            const res: any = await mutation.mutateAsync(payload);
            if (res?.success) {
                showSuccessToast(isEdit ? "Updated successfully!" : "Added successfully!");
                setOpen(false);
                queryClient.invalidateQueries({ queryKey: [ENDPOINT.category] });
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
            resetImage={() => { }}
            isLoading={mutation.isPending}

        >

            <div className="grid grid-cols-1 gap-4">
                <Input
                    id="name"
                    label="Category Name"
                    name="name"
                    value={values.name}
                    onChange={handleChange}
                    placeholder="Enter category name"
                    error={formik.touched.name && formik.errors.name}
                    required
                />
                <Input
                    id="details"
                    type="textarea"
                    label="Details"
                    name="details"
                    value={values.details}
                    onChange={handleChange}
                    placeholder="Enter category details"
                />

                <SingleImageUpload
                    setImage={setLogo}
                    title={"Category Logo"}
                    open={isEdit}
                    previewImage={data?.logo}
                />
            </div>

        </DialogBox>
    )
}
