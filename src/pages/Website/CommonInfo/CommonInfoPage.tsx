import { useState } from "react";
import type { IAboutUs, IAboutUsResp } from "../../../interface/website.interface";
import { PageHeader } from "../../../masterTable/PageHeader";
import useFetchData from "../../../services/query";
import { CommonInfoForm } from "./CommonInfoForm";
import { ENDPOINT } from "../../../constant/endpoint";




export default function CommonPageIndex({ title, category }: { title: string, category: string }) {
    const [openModal, setOpenModal] = useState(false);
    const [data, setData] = useState<IAboutUs | null>(null);
    const { data: commonData, isLoading } = useFetchData<IAboutUsResp>(ENDPOINT.returnpolicy, ENDPOINT.returnpolicy);
    const categoryData = commonData?.data.filter((item: IAboutUs) => item.category === category);
    return (
        <div>
            <PageHeader
                title={title}
                onAdd={() => {
                    setOpenModal(true);

                    if (categoryData && categoryData.length > 0) {
                        setData(categoryData[0]);
                    } else {
                        setData(null);
                    }
                }}

                btnText={`${categoryData?.length ? 'Edit' : 'Add'} ${title}`}
            />

            <CommonInfoForm
                open={openModal}
                setOpen={setOpenModal}
                title={data ? "Edit" : "Add"}
                data={data || null}
                category={category}
            />
            {
                isLoading ? (
                    <div className="flex items-center justify-center mt-6">
                        <span className="loading loading-dots loading-md">Loading...</span>
                    </div>
                ) : (
                    <div>
                        <div className="mt-6 flex flex-col  gap-4">
                            {categoryData?.length ? (
                                <div className="prose prose-sm md:prose-lg lg:prose-xl max-w-none">
                                    <p className="text-gray-900 text-2xl py-4 font-semibold">{categoryData?.[0].title}</p>
                                    <p className="text-sm">{categoryData?.[0].content}</p>
                                </div>
                            ) : (
                                <p className="text-gray-500">No data found.</p>
                            )}
                        </div>
                    </div>
                )
            }
        </div>
    )
}