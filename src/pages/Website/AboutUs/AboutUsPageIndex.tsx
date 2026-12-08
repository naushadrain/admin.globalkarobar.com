import { useState } from "react";
import { ENDPOINT } from "../../../constant/endpoint";
import type { IAboutUs, IAboutUsResp } from "../../../interface/website.interface";
import { PageHeader } from "../../../masterTable/PageHeader";
import useFetchData from "../../../services/query";
import { AboutUsForm } from "./AboutUsForm";



export default function AboutUsPageIndex() {
    const [openModal, setOpenModal] = useState(false);
    const [data, setData] = useState<IAboutUs | null>(null);
    const { data: aboutUs, isLoading: isLoadingAboutUs } = useFetchData<IAboutUsResp>(ENDPOINT.aboutus, ENDPOINT.aboutus);



    return (
        <div>
            <PageHeader
                title={"About Us"}
                onAdd={() => {
                    setOpenModal(true);
                    setData(aboutUs?.data.length ? aboutUs.data[0] : null);
                }}
                btnText={`${aboutUs?.data.length ? 'Edit' : 'Add'} About Us`}
            />

            <AboutUsForm
                open={openModal}
                setOpen={setOpenModal}
                title={data ? "Edit" : "Add"}
                data={data || null}
            />


            {
                isLoadingAboutUs ? (
                    <div className="flex items-center justify-center mt-6">
                        <span className="loading loading-dots loading-md">Loading...</span>
                    </div>
                ) : (
                    <div>
                        <div className="mt-6">
                            {aboutUs?.data.length ? (
                                <div className="prose prose-sm md:prose-lg lg:prose-xl max-w-none">
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="flex flex-col gap-4" >
                                            <h2>{aboutUs.data[0].title}</h2>
                                            <p>{aboutUs.data[0].content}</p>
                                        </div>

                                        <div className="flex items-center justify-center">
                                            <img
                                                src={aboutUs.data[0].imageUrl}
                                                alt={aboutUs.data[0].title}
                                                className="w-full h-auto rounded-md"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    No about us found.
                                </p>
                            )}
                        </div>
                    </div >
                )
            }
        </div >
    )


}