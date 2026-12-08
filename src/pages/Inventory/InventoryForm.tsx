import { useQueryClient } from "@tanstack/react-query";
import type { IBaseProps } from "../../interface/global.interface";
import type { IInventory } from "../../interface/inventory.interface";
import useFetchData from "../../services/query";
import { ENDPOINT } from "../../constant/endpoint";
import type { IProductResp } from "../../interface/product.interface";
import { useMutationHandler } from "../../services/mutation";
import { useFormik } from "formik";
import { showSuccessToast } from "../../utils/toast";
import DialogBox from "../../components/DialogBox";
import Select from "../../components/Select";
import Input from "../../components/Input";
import { INVENTORY_STATUS_DATA, INVENTORY_TRANSACTION_DATA } from "../../constant/constant";
import { INVENTORY_VALIDATION_SCHEMA } from "../../validations/global.validation";



interface IProps extends IBaseProps {
    data: IInventory | null;
}

export const InventoryForm = ({ open, setOpen, data, title }: IProps) => {

    const queryClient = useQueryClient();

    const isEdit = title === "Edit";

    const { data: product } = useFetchData<IProductResp>(ENDPOINT.product, ENDPOINT.product);

    const mutation = useMutationHandler(
        isEdit ? `${ENDPOINT.inventory}/${data?._id}` : ENDPOINT.inventory,
        isEdit ? "PATCH" : "POST"
    );

    const formik = useFormik({
        initialValues: {
            product: title === "Add" ? '' : data?.product?._id || '',
            batchNo: title === "Add" ? '' : data?.batchNo || '',
            date: title === "Add" ? '' : data?.date || '',
            size: title === "Add" ? '' : data?.size || '',
            color: title === "Add" ? '' : data?.color || '',
            quantity: title === "Add" ? 0 : data?.quantity || 0,
            transaction: title === "Add" ? '' : data?.transaction || '',
            reservedQuantity: title === "Add" ? 0 : data?.reservedQuantity || 0,
            damagedQuantity: title === "Add" ? 0 : data?.damagedQuantity || 0,
            minimumThreshold: title === "Add" ? 0 : data?.minimumThreshold || 0,
            availableQuantity: title === "Add" ? 0 : data?.availableQuantity || 0,
            purchaseRate: title === "Add" ? 0 : data?.purchaseRate || 0,
            mrpRate: title === "Add" ? 0 : data?.mrpRate || 0,
            manufactureDate: title === "Add" ? '' : data?.manufactureDate || '',
            expireDate: title === "Add" ? '' : data?.expireDate || '',
            status: title === "Add" ? '' : data?.status || '',
            remarks: title === "Add" ? '' : data?.remarks || '',
        },
        validationSchema: INVENTORY_VALIDATION_SCHEMA, 
        enableReinitialize: true,
        onSubmit: async (values) => {
            const res: any = await mutation.mutateAsync(values);

            if (res?.success) {
                showSuccessToast(isEdit ? "Updated successfully!" : "Added successfully!");
                setOpen(false);
                queryClient.invalidateQueries({ queryKey: [ENDPOINT.inventory] });
                formik.resetForm();
            }
        }
    });

    const { values, handleChange, handleSubmit, resetForm, touched, errors } = formik;

    return (
        <DialogBox
            open={open}
            setOpen={setOpen}
            title={title}
            handleSubmit={handleSubmit}
            resetForm={resetForm}
        >

            <div className="grid grid-cols-2 gap-4">
                <Select
                    label="Product"
                    name="product"
                    onChange={handleChange}
                    value={values.product}
                    id="product"
                    options={
                        product?.products?.map((item) =>
                            ({ value: item._id, label: item.productName }))
                        || []
                    }
                    error={touched.product}
                    required
                />
                <Input
                    label="Quantity"
                    name="quantity"
                    onChange={handleChange}
                    value={values.quantity}
                    id="quantity"
                    placeholder="Quantity"
                    error={touched.quantity && errors.quantity}
                    required
                />

                <Input
                    label="Batch No"
                    name="batchNo"
                    onChange={handleChange}
                    value={values.batchNo}
                    id="batchNo"
                    placeholder="Batch No"
                    required
                />

                <Input
                    label="Date"
                    name="date"
                    onChange={handleChange}
                    value={values.date}
                    id="date"
                    placeholder="Date"
                    type="date"
                    error={touched.date && errors.date}
                    required
                />

                <Select
                    label="Transaction"
                    name="transaction"
                    onChange={handleChange}
                    value={values.transaction}
                    id="transaction"
                    options={
                        INVENTORY_TRANSACTION_DATA.map((item) => ({ value: item.value, label: item.label }))
                    }
                    required
                />

                <Input
                    label="Available Quantity"
                    name="availableQuantity"
                    onChange={handleChange}
                    value={values.availableQuantity}
                    id="availableQuantity"
                    placeholder="Available Quantity"
                    error={touched.availableQuantity && errors.availableQuantity}
                    required
                />

                <Input
                    label="Reserved Quantity"
                    name="reservedQuantity"
                    onChange={handleChange}
                    value={values.reservedQuantity}
                    id="reservedQuantity"
                    placeholder="Reserved Quantity"
                    error={touched.reservedQuantity && errors.reservedQuantity}
                    required
                />

                <Input
                    label="Damaged Quantity"
                    name="damagedQuantity"
                    onChange={handleChange}
                    value={values.damagedQuantity}
                    id="damagedQuantity"
                    placeholder="Damaged Quantity"
                    error={touched.damagedQuantity && errors.damagedQuantity}
                    required
                />

                <Input
                    label="Minimum Threshold"
                    name="minimumThreshold"
                    onChange={handleChange}
                    value={values.minimumThreshold}
                    id="minimumThreshold"
                    placeholder="Minimum Threshold"
                    error={touched.minimumThreshold && errors.minimumThreshold}
                    required
                />

                <Input
                    label="Purchase Rate"
                    name="purchaseRate"
                    onChange={handleChange}
                    value={values.purchaseRate}
                    id="purchaseRate"
                    placeholder="Purchase Rate"
                    error={touched.purchaseRate && errors.purchaseRate}
                    required
                />

                <Input
                    label="MRP Rate"
                    name="mrpRate"
                    onChange={handleChange}
                    value={values.mrpRate}
                    id="mrpRate"
                    placeholder="MRP Rate"
                    error={touched.mrpRate && errors.mrpRate}
                    required
                />

                <Input
                    label="Size"
                    name="size"
                    onChange={handleChange}
                    value={values.size}
                    id="size"
                    placeholder="Size"
                    required
                />

                <Input
                    label="Color"
                    name="color"
                    onChange={handleChange}
                    value={values.color}
                    id="color"
                    placeholder="Color"
                    type="color"
                    required
                />

                <Input
                    label="Expire Date"
                    name="expireDate"
                    onChange={handleChange}
                    value={values.expireDate}
                    id="expireDate"
                    placeholder="Expire Date"
                    type="date"
                    required
                />

                <Input
                    label="Manufacture Date"
                    name="manufactureDate"
                    onChange={handleChange}
                    value={values.manufactureDate}
                    id="manufactureDate"
                    placeholder="Manufacture Date"
                    type="date"
                />

                <Select
                    label="Status"
                    name="status"
                    onChange={handleChange}
                    value={values.status}
                    id="status"
                    options={
                        INVENTORY_STATUS_DATA.map((item) => ({ value: item.value, label: item.label }))
                    }
                    error={errors.status}
                    touched={touched.status}
                    required
                />
            </div>

            <div className="py-4">
                <Input
                    label="Remarks"
                    name="remarks"
                    onChange={handleChange}
                    value={values.remarks}
                    id="remarks"
                    placeholder="Remarks"
                    type="textarea"
                />
            </div>

        </DialogBox>
    )
}