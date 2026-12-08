import { useQueryClient } from "@tanstack/react-query";
import type { IBaseProps } from "../../../interface/global.interface";
import type { IAboutUs } from "../../../interface/website.interface";
import { useState } from "react";
import { useMutationHandler } from "../../../services/mutation";
import { ENDPOINT } from "../../../constant/endpoint";
import { useFormik } from "formik";
import { showSuccessToast } from "../../../utils/toast";
import DialogBox from "../../../components/DialogBox";
import Input from "../../../components/Input";
import SingleImageUpload from "../../../components/SingleImageUploader";




interface IProps extends IBaseProps {
    data?: IAboutUs | null;
}

export const AboutUsForm = ({ open, setOpen, title, data }: IProps) => {

    const queryClient = useQueryClient();
    const isEdit = title === "Edit";
    const [imageUrl, setImageUrl] = useState<string | null>(null);

    const mutation = useMutationHandler(
        isEdit ? `${ENDPOINT.aboutus}/${data?._id}` : ENDPOINT.aboutus,
        isEdit ? "PATCH" : "POST"
    );

    const formik = useFormik({
        initialValues: {
            title: title === "Add" ? '' : data?.title || '',
            content: title === "Add" ? '' : data?.content || '',
        },
        enableReinitialize: true,
        onSubmit: async (values) => {
            const payload = { ...values, imageUrl };
            const res: any = await mutation.mutateAsync(payload);
            if (res?.success) {
                showSuccessToast(isEdit ? "Updated successfully!" : "Added successfully!");
                setOpen(false);
                queryClient.invalidateQueries({ queryKey: [ENDPOINT.aboutus] });
                formik.resetForm();
            }
        }
    });

    const { values, handleChange, handleSubmit, resetForm } = formik;
    return (
        <DialogBox
            open={open}
            setOpen={setOpen}
            title={title}
            handleSubmit={handleSubmit}
            resetForm={resetForm}
            resetImage={() => { }}
            isLoading={mutation.isPending}
        >
            <div className="grid grid-cols-1 gap-4">
                <Input
                    id="title"
                    label="Title"
                    name="title"
                    value={values.title}
                    onChange={handleChange}
                    placeholder="Enter title"
                    required
                />

                <Input
                    id="content"
                    type="textarea"
                    label="Content"
                    name="content"
                    value={values.content}
                    onChange={handleChange}
                    placeholder="Enter content"
                />
            </div>

            <div className="mt-4">
                <SingleImageUpload
                    setImage={setImageUrl}
                    title={"About Us Image"}
                    open={isEdit}
                    previewImage={data?.imageUrl}
                />
            </div>
        </DialogBox>
    )
}