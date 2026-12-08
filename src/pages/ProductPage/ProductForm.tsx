import { useQueryClient } from "@tanstack/react-query";
import { useFormik } from "formik";
import DialogBox from "../../components/DialogBox";
import Input from "../../components/Input";
import Select from "../../components/Select";
import { ENDPOINT } from "../../constant/endpoint";
import type { IBrandResponse } from "../../interface/brand.interface";
import type { ICategoryResp } from "../../interface/category.interface";
import type { IBaseProps } from "../../interface/global.interface";
import type { IProduct } from "../../interface/product.interface";
import { useMutationHandler } from "../../services/mutation";
import useFetchData from "../../services/query";
import { showErrorToast, showSuccessToast } from "../../utils/toast";
import { CompressImageToMaxSize } from "../../utils/compress";
import { PRODUCT_VALIDATION_SCHEMA } from "../../validations/global.validation";
import { useState } from "react";



interface IProps extends IBaseProps {
    data?: IProduct | null;
}



export const ProductForm = ({ open, setOpen, title, data }: IProps) => {
    const [sizeInputs, setSizeInputs] = useState<{ [key: number]: string }>({});

    const queryClient = useQueryClient();
    const isEdit = title === "Edit";


    const { data: categories } = useFetchData<ICategoryResp>(ENDPOINT.category, ENDPOINT.category);

    const { data: brands } = useFetchData<IBrandResponse>(ENDPOINT.brand, ENDPOINT.brand);


    const mutation = useMutationHandler(
        isEdit ? `${ENDPOINT.product}/${data?._id}` : ENDPOINT.product,
        isEdit ? "PATCH" : "POST"
    );

    const formik = useFormik({
        initialValues: {
            productName: title === "Add" ? '' : data?.productName || '',
            brand: title === "Add" ? '' : data?.brand?._id || '',
            category: title === "Add" ? '' : data?.category?._id || '',
            barcode: title === "Add" ? '' : data?.barcode || '',
            unitOfMeasure: title === "Add" ? '' : data?.unitOfMeasure || '',
            minimumOrderQuantity: title === "Add" ? null : data?.minimumOrderQuantity || null,
            mrpRate: title === "Add" ? null : data?.mrpRate || null,
            details: title === "Add" ? '' : data?.details || '',
            productCode: title === "Add" ? '' : data?.productCode || '',
            offer: title === "Add" ? null : data?.offer || null,
            valiedUpto: title === "Add" ? '' : data?.valiedUpto || '',
            stockCount: title === "Add" ? null : data?.stockCount || null,
            specifications: title === "Add" ? [
                { key: "", value: "", unit: "" }
            ] : data?.specifications || [
                { key: "", value: "", unit: "" }
            ],
            differenciator: title === "Add" ? '' : data?.differenciator || '',
            images: title === "Add" ? [
                { code: "", image: "", sizesAvailable: [] },
                { code: "", image: "", sizesAvailable: [] },
                { code: "", image: "", sizesAvailable: [] },
                { code: "", image: "", sizesAvailable: [] }
            ] :
                data?.images || [
                    { code: "", image: "", sizesAvailable: [] },
                    { code: "", image: "", sizesAvailable: [] },
                    { code: "", image: "", sizesAvailable: [] },
                    { code: "", image: "", sizesAvailable: [] }
                ],
        },
        validationSchema: PRODUCT_VALIDATION_SCHEMA,
        enableReinitialize: true,
        onSubmit: async (values) => {
            const filteredSpecifications = values.specifications.filter(
                (spec) =>
                    spec.key.trim() !== "" &&
                    spec.value.trim() !== ""
            );
            const payload = {
                ...values,
                mrpRate: Number(values.mrpRate),
                offer: Number(values.offer),
                minimumOrderQuantity: Number(values.minimumOrderQuantity),
                stockCount: Number(values.stockCount),
                specifications: filteredSpecifications.length > 0
                    ? filteredSpecifications
                    : undefined,
            };
            const res: any = await mutation.mutateAsync(payload);
            if (res?.success) {
                showSuccessToast(isEdit ? "Updated successfully!" : "Added successfully!");
                queryClient.invalidateQueries({ queryKey: [ENDPOINT.myproducts] });
                setOpen(false);
                formik.resetForm();
            }
        }
    });

    const { values, handleChange, handleSubmit } = formik;


    const handleImageUpload = async (file: File, index: number) => {
        try {
            if (!file.type.startsWith("image/")) {
                showErrorToast("Please select a valid image")
                return
            }

            const compressed = await CompressImageToMaxSize(file, 900)

            const reader = new FileReader()
            reader.onload = () => {
                formik.setFieldValue(`images[${index}].image`, reader.result)
            }
            reader.readAsDataURL(compressed)

        } catch (err) {
            console.error(err)
            showErrorToast("Image must be under 900KB")
        }
    }


    const handleAddSize = (imageIndex: number, size: string) => {
        if (!size.trim()) return;

        const currentSizes = values.images[imageIndex].sizesAvailable || [];
        if (!currentSizes.includes(size.trim())) {
            formik.setFieldValue(
                `images[${imageIndex}].sizesAvailable`,
                [...currentSizes, size.trim()]
            );
        }
    };

    const handleRemoveSize = (imageIndex: number, sizeIndex: any) => {
        const currentSizes = values.images[imageIndex].sizesAvailable || [];
        const newSizes = currentSizes.filter((_, i) => i !== sizeIndex);
        formik.setFieldValue(`images[${imageIndex}].sizesAvailable`, newSizes);
    };
    const handleSizeInputChange = (imageIndex: number, value: string) => {
        // Check for comma-separated values
        if (value.includes(',')) {
            const sizes = value.split(',').map(s => s.trim()).filter(s => s);
            const currentSizes = values.images[imageIndex].sizesAvailable || [];
            const newSizes = [...currentSizes];

            sizes.forEach(size => {
                if (!newSizes.includes(size)) {
                    newSizes.push(size);
                }
            });

            formik.setFieldValue(`images[${imageIndex}].sizesAvailable`, newSizes);
            setSizeInputs(prev => ({ ...prev, [imageIndex]: '' }));
        } else {
            setSizeInputs(prev => ({ ...prev, [imageIndex]: value }));
        }
    };

    const handleSizeInputKeyDown = (imageIndex: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        const inputValue = sizeInputs[imageIndex] || '';
        const currentSizes = values.images[imageIndex].sizesAvailable || [];

        if (e.key === 'Enter') {
            e.preventDefault();
            if (inputValue.trim()) {
                handleAddSize(imageIndex, inputValue);
            }
        } else if (e.key === 'Backspace' && !inputValue && currentSizes.length > 0) {
            // Remove last size on backspace if input is empty
            handleRemoveSize(imageIndex, currentSizes[currentSizes.length - 1]);
        }
    };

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

            <div className="grid grid-cols-2 gap-4">
                <Select
                    label="Category"
                    name="category"
                    onChange={handleChange}
                    value={values.category}
                    id="category"
                    required
                    options={
                        categories?.data?.map((item) =>
                            ({ value: item._id, label: item.name }))
                        || []
                    }
                    error={formik.touched.category && formik.errors.category}
                    touched={formik.touched.category}
                />

                <Select
                    label="Brand"
                    name="brand"
                    onChange={handleChange}
                    value={values.brand}
                    id="brand"
                    options={
                        brands?.brands?.map((item) =>
                            ({ value: item._id, label: item.name }))
                        || []
                    }
                    error={formik.touched.brand && formik.errors.brand}
                    touched={formik.touched.brand}
                    required

                />
                <Input
                    id="productName"
                    placeholder="Product Name"
                    label="Product Name"
                    name="productName"
                    onChange={handleChange}
                    value={values.productName}
                    error={formik.touched.productName && formik.errors.productName}
                    required

                />
                <Input
                    label="Product Code"
                    name="productCode"
                    onChange={handleChange}
                    value={values.productCode}
                    id="productCode"
                    placeholder="PRD-TSHIRT-BLK-M-001"
                    error={formik.touched.productCode && formik.errors.productCode}
                    required
                />

                <Input
                    id="unitOfMeasure"
                    label="Unit Of Measure"
                    name="unitOfMeasure"
                    onChange={handleChange}
                    value={values.unitOfMeasure}
                    placeholder="Ex: Per Kg, Per Piece etc."
                />
                <Input
                    label="Minimum Order Quantity"
                    name="minimumOrderQuantity"
                    onChange={handleChange}
                    value={values.minimumOrderQuantity as number}
                    id="minimumOrderQuantity"
                    placeholder="Minimum Order Quantity"
                    error={formik.touched.minimumOrderQuantity && formik.errors.minimumOrderQuantity}
                    required

                />

                <Input
                    label="MRP Rate"
                    name="mrpRate"
                    onChange={handleChange}
                    value={values.mrpRate as number}
                    id="mrpRate"
                    placeholder="MRP Rate"
                    error={formik.touched.mrpRate && formik.errors.mrpRate}
                    required

                />

                <Input
                    label="Stock Count"
                    name="stockCount"
                    onChange={handleChange}
                    value={values.stockCount as number}
                    id="stockCount"
                    placeholder="Stock count"
                />


                <Select
                    label="Differenciator"
                    name="differenciator"
                    onChange={handleChange}
                    value={values.differenciator}
                    id="differenciator"
                    options={[
                        { value: "New Arrival", label: "New Arrival" },
                        { value: "Best Seller", label: "Best Seller" },
                        { value: "Offer", label: "Offer" },
                        { value: "Featured", label: "Featured" },
                        { value: "Top Selling", label: "Top Selling" },
                    ]}
                    error={formik.touched.differenciator && formik.errors.differenciator}
                    touched={formik.touched.differenciator}
                />
                {/* If Offer is selected then show offer price */}
                {values.differenciator === "Offer" && (
                    <Input
                        label="Offer Discount"
                        name="offer"
                        onChange={handleChange}
                        value={values.offer as number}
                        id="offer"
                        placeholder="Offer Discount % only number"
                        error={formik.touched.offer && formik.errors.offer}
                    />
                )}
                {values.differenciator === "Offer" && (
                    <Input
                        label="Offer Valid Upto"
                        name="valiedUpto"
                        onChange={handleChange}
                        value={values.valiedUpto}
                        id="valiedUpto"
                        type="date"
                        placeholder="Date in YYYY-MM-DD format"
                        error={formik.touched.offer && formik.errors.offer}
                    />
                )}

                {/* Specifications */}
                <div className="col-span-2">
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="font-semibold text-sm">Specifications</h3>
                        <button
                            type="button"
                            onClick={() =>
                                formik.setFieldValue("specifications", [
                                    ...values.specifications,
                                    { key: "", value: "", unit: "" }
                                ])
                            }
                            className="px-3 py-1 bg-[#f85606] text-white rounded-full text-sm"
                        >
                            + Add
                        </button>
                    </div>

                    <div className="space-y-3">
                        {values.specifications?.map((spec, index) => (
                            <div key={index} className="grid grid-cols-4 gap-2 items-end">
                                <Input
                                    id="key"
                                    label="Key"
                                    name={`specifications[${index}].key`}
                                    value={spec.key}
                                    onChange={handleChange}
                                    placeholder="Eg: fabric"
                                />

                                <Input
                                    id="value"
                                    label="Value"
                                    name={`specifications[${index}].value`}
                                    value={spec.value}
                                    onChange={handleChange}
                                    placeholder="Eg: cotton"
                                />

                                <Input
                                    id="unit"
                                    label="Unit"
                                    name={`specifications[${index}].unit`}
                                    value={spec.unit}
                                    onChange={handleChange}
                                    placeholder="Eg: 100% pure"
                                />

                                <button
                                    type="button"
                                    onClick={() => {
                                        const newSpecs = values.specifications.filter((_, i) => i !== index);
                                        formik.setFieldValue("specifications", newSpecs);
                                    }}
                                    className="h-[40px]  text-red-500 rounded"
                                >
                                    ✕
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

            </div>

            <div className="w-full">
                <div className="flex justify-between items-center mb-3">
                    <h3 className="font-semibold text-sm">Product Images</h3>
                    <button
                        type="button"
                        onClick={() =>
                            formik.setFieldValue("images", [
                                ...values.images,
                                { code: "", image: "", sizesAvailable: [] }
                            ])
                        }
                        className="px-3 py-1 bg-[#f85606] text-white rounded-full text-sm"
                    >
                        + Add Images
                    </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    {values.images.map((img, index) => (
                        <div
                            key={index}
                            className="relative border border-gray-300 rounded-lg p-2 shadow-sm hover:shadow-md transition"
                        >
                            {/* Hidden file input */}
                            <input
                                type="file"
                                accept="image/*"
                                id={`image-${index}`}
                                className="hidden"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) handleImageUpload(file, index);
                                }}
                            />

                            {/* Image Box */}
                            {img.image ? (
                                <div className="w-full h-24 rounded bg-gray-100 overflow-hidden mb-2">
                                    <img
                                        src={img.image}
                                        alt="preview"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            ) : (
                                <label
                                    htmlFor={`image-${index}`}
                                    className="cursor-pointer flex flex-col items-center justify-center mb-2"
                                >
                                    <div className="flex items-center gap-2 px-4 py-2 bg-emerald-400 hover:bg-emerald-500 text-gray-800 rounded-lg transition">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                        </svg>
                                        <span className="text-sm font-medium">Choose a file</span>
                                    </div>
                                    <span className="text-gray-500 text-xs mt-2">No file chosen</span>
                                </label>
                            )}

                            {/* Hover Delete Button */}
                            {img.image && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        const newImages = values.images.filter((_, i) => i !== index);
                                        formik.setFieldValue("images", newImages);
                                    }}
                                    className="bg-red-500 text-white px-2 py-1 rounded text-xs mb-2 w-full"
                                >
                                    Delete
                                </button>
                            )}

                            {/* Color Code Input */}
                            <div className="flex items-center gap-1 mb-2">
                                <Input
                                    id={`color-${index}`}
                                    label="Color"
                                    name={`images[${index}].code`}
                                    value={img.code}
                                    onChange={handleChange}
                                    placeholder="#FF0000"
                                    type="color"
                                />
                                {img.code && (
                                    <div
                                        className="w-5 h-5 rounded border mt-4"
                                        style={{ backgroundColor: img.code }}
                                    />
                                )}
                            </div>

                            {/* Available Sizes - Multi-input */}
                            <div className="border-t pt-2">
                                <label className="text-xs font-medium mb-1 block">
                                    Sizes
                                </label>

                                <div className="relative">
                                    {/* Multi-input Container */}
                                    <div className="flex flex-wrap gap-1 px-2 py-1.5 border rounded-lg bg-white min-h-[32px] focus-within:ring-2 focus-within:ring-[#f85606] focus-within:border-[#f85606]">
                                        {/* Selected Sizes as Tags */}
                                        {img.sizesAvailable?.map((size, sizeIndex) => (
                                            <span
                                                key={sizeIndex}
                                                className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#f85606] text-white rounded-full text-xs"
                                            >
                                                {size}
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveSize(index, sizeIndex)} // ✅ pass index
                                                    className="hover:bg-red-600 rounded-full w-3 h-3 flex items-center justify-center"
                                                >
                                                    ✕
                                                </button>
                                            </span>
                                        ))}

                                        {/* Input Field */}
                                        <input
                                            type="text"
                                            value={sizeInputs[index] || ''}
                                            onChange={(e) => handleSizeInputChange(index, e.target.value)}
                                            onKeyDown={(e) => handleSizeInputKeyDown(index, e)}
                                            placeholder={img.sizesAvailable?.length ? "" : "Type sizes (press Enter or use comma)"}
                                            className="flex-1 min-w-[120px] outline-none text-xs bg-transparent"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="py-4">
                <Input
                    label="Details"
                    name="details"
                    onChange={handleChange}
                    value={values.details}
                    id="details"
                    placeholder="Details"
                    type="textarea"
                    required
                />
            </div>
        </DialogBox>
    )
}