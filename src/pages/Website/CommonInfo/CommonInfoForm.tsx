import { useQueryClient } from "@tanstack/react-query";
import { useFormik } from "formik";
import DialogBox from "../../../components/DialogBox";
import Input from "../../../components/Input";
import type { IBaseProps } from "../../../interface/global.interface";
import type { IAboutUs } from "../../../interface/website.interface";
import { useMutationHandler } from "../../../services/mutation";
import { showSuccessToast } from "../../../utils/toast";
import { ENDPOINT } from "../../../constant/endpoint";



interface IProps extends IBaseProps {
    data?: IAboutUs | null;
    category: string;
}

export const CommonInfoForm = ({ open, setOpen, title, data, category }: IProps) => {

    const queryClient = useQueryClient();
    const isEdit = title === "Edit";

    const mutation = useMutationHandler(
        isEdit ? `${ENDPOINT.returnpolicy}/${data?._id}` : ENDPOINT.returnpolicy,
        isEdit ? "PATCH" : "POST"
    );

    const formik = useFormik({
        initialValues: {
            title: title === "Add" ? '' : data?.title || '',
            content: title === "Add" ? '' : data?.content || '',
        },
        enableReinitialize: true,
        onSubmit: async (values) => {
            const res: any = await mutation.mutateAsync({ ...values, category });
            if (res?.success) {
                showSuccessToast(isEdit ? "Updated successfully!" : "Added successfully!");
                setOpen(false);
                queryClient.invalidateQueries({ queryKey: [ENDPOINT.returnpolicy] });
                formik.resetForm();
            }
        }
    });

    const { values, handleChange, handleSubmit, resetForm } = formik;

    return (
        <DialogBox
            open={open}
            setOpen={setOpen}
            title={`${title} ${category}`}
            handleSubmit={handleSubmit}
            resetForm={resetForm}
            resetImage={() => { }}
            isLoading={mutation.isPending}
        >
            <div className="grid grid-cols-1 gap-4">
                <Input
                    label="Title"
                    name="title"
                    value={values.title}
                    onChange={handleChange}
                    id="title"
                    type="text"
                    placeholder="Title"
                />
                {/* <Select
                    label="Category"
                    name="category"
                    value={values.category}
                    onChange={handleChange}
                    id="category"
                    placeholder="Category"
                    options={[
                        { value: COMMON_INFO_TYPE.RETURN_POLICY, label: "Return Policy" },
                        { value: COMMON_INFO_TYPE.COOKIE_POLICY, label: "Cookie Policy" },
                        { value: COMMON_INFO_TYPE.TERMS_OF_SERVICE, label: "Terms of Service" },
                        { value: COMMON_INFO_TYPE.TERMS_AND_CONDITIONS, label: "Terms and Conditions" },
                        { value: COMMON_INFO_TYPE.PRIVACY_POLICY, label: "Privacy Policy" },
                        { value: COMMON_INFO_TYPE.SHIPPING_INFO, label: "Shipping Info" },
                        { value: COMMON_INFO_TYPE.TRACK_ORDER, label: "Track Order" },
                    ]}
                /> */}
                <Input
                    label="Content"
                    name="content"
                    value={values.content}
                    onChange={handleChange}
                    id="content"
                    type="textarea"
                    placeholder="Content"
                />
            </div>

        </DialogBox>
    );
}