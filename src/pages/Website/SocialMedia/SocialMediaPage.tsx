import { useQueryClient } from "@tanstack/react-query";
import { useFormik } from "formik";
import { ExternalLink, Facebook, Instagram, Save, Twitter, Youtube } from "lucide-react";
import * as Yup from "yup";
import { ENDPOINT } from "../../../constant/endpoint";
import type { ISocialMediaResp } from "../../../interface/website.interface";
import { useMutationHandler } from "../../../services/mutation";
import useFetchData from "../../../services/query";
import { showSuccessToast } from "../../../utils/toast";

type SocialField = "facebookLink" | "twitterLink" | "instagramLink" | "youtubeLink";

const PLATFORMS: {
    field: SocialField;
    name: string;
    icon: React.ReactNode;
    color: string;
    placeholder: string;
}[] = [
    {
        field: "facebookLink",
        name: "Facebook",
        icon: <Facebook size={20} />,
        color: "bg-[#1877F2]",
        placeholder: "https://facebook.com/yourpage",
    },
    {
        field: "twitterLink",
        name: "Twitter / X",
        icon: <Twitter size={20} />,
        color: "bg-black",
        placeholder: "https://x.com/yourhandle",
    },
    {
        field: "instagramLink",
        name: "Instagram",
        icon: <Instagram size={20} />,
        color: "bg-linear-to-br from-[#F58529] via-[#DD2A7B] to-[#8134AF]",
        placeholder: "https://instagram.com/yourhandle",
    },
    {
        field: "youtubeLink",
        name: "YouTube",
        icon: <Youtube size={20} />,
        color: "bg-[#FF0000]",
        placeholder: "https://youtube.com/@yourchannel",
    },
];

const urlRule = Yup.string().trim().url("Enter a valid URL starting with http:// or https://");

const SocialMediaSchema = Yup.object().shape({
    facebookLink: urlRule,
    twitterLink: urlRule,
    instagramLink: urlRule,
    youtubeLink: urlRule,
});

export default function SocialMediaPage() {
    const queryClient = useQueryClient();
    const { data: socialMedia, isLoading } = useFetchData<ISocialMediaResp>(
        ENDPOINT.footerlinks,
        ENDPOINT.footerlinks
    );

    // The backend stores a single social media record; edit it if it exists
    const existing = socialMedia?.data?.length ? socialMedia.data[0] : null;
    const isEdit = Boolean(existing?._id);

    const mutation = useMutationHandler(
        isEdit ? `${ENDPOINT.footerlinks}/${existing?._id}` : ENDPOINT.footerlinks,
        isEdit ? "PATCH" : "POST"
    );

    const formik = useFormik({
        initialValues: {
            facebookLink: existing?.facebookLink || "",
            twitterLink: existing?.twitterLink || "",
            instagramLink: existing?.instagramLink || "",
            youtubeLink: existing?.youtubeLink || "",
        },
        validationSchema: SocialMediaSchema,
        enableReinitialize: true,
        onSubmit: async (values) => {
            const payload = {
                facebookLink: values.facebookLink.trim(),
                twitterLink: values.twitterLink.trim(),
                instagramLink: values.instagramLink.trim(),
                youtubeLink: values.youtubeLink.trim(),
            };
            const res: any = await mutation.mutateAsync(payload);
            if (res?.success) {
                showSuccessToast(isEdit ? "Social media links updated!" : "Social media links added!");
                queryClient.invalidateQueries({ queryKey: [ENDPOINT.footerlinks] });
            }
        },
    });

    const { values, errors, touched, handleChange, handleBlur, handleSubmit, dirty, resetForm } = formik;

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Social Media</h1>
                <p className="text-sm text-gray-500 mt-1">
                    Manage the social media links shown in the website footer.
                </p>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center mt-6">
                    <span className="loading loading-dots loading-md">Loading...</span>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="max-w-3xl">
                    <div className="grid grid-cols-1 gap-4">
                        {PLATFORMS.map(({ field, name, icon, color, placeholder }) => {
                            const value = values[field];
                            const error = touched[field] && errors[field];
                            const canOpen = Boolean(value) && !errors[field];

                            return (
                                <div
                                    key={field}
                                    className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                                >
                                    <div className="flex items-center gap-3 sm:w-44 shrink-0">
                                        <span
                                            className={`${color} flex h-10 w-10 items-center justify-center rounded-lg text-white`}
                                        >
                                            {icon}
                                        </span>
                                        <div>
                                            <p className="text-sm font-semibold text-gray-900">{name}</p>
                                            <p className={`text-xs ${value ? "text-green-600" : "text-gray-400"}`}>
                                                {value ? "Connected" : "Not set"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <input
                                                id={field}
                                                name={field}
                                                type="url"
                                                value={value}
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                placeholder={placeholder}
                                                className={`w-full rounded-md border px-3 py-2 text-[13px] focus:outline-none focus:ring-1 ${error
                                                    ? "border-red-500 focus:ring-red-500"
                                                    : "border-gray-300 focus:ring-[#f85606]"
                                                    }`}
                                            />
                                            <a
                                                href={canOpen ? value : undefined}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                title="Open link"
                                                aria-disabled={!canOpen}
                                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border ${canOpen
                                                    ? "border-gray-300 text-gray-600 hover:text-[#f85606] hover:border-[#f85606]"
                                                    : "pointer-events-none border-gray-200 text-gray-300"
                                                    }`}
                                            >
                                                <ExternalLink size={16} />
                                            </a>
                                        </div>
                                        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-6 flex items-center justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => resetForm()}
                            disabled={!dirty || mutation.isPending}
                            className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Reset
                        </button>
                        <button
                            type="submit"
                            disabled={!dirty || mutation.isPending}
                            className="flex items-center gap-2 rounded-md bg-[#f85606] px-4 py-2 text-sm text-white hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {mutation.isPending ? (
                                <span className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white" />
                            ) : (
                                <Save size={16} />
                            )}
                            {isEdit ? "Update Links" : "Save Links"}
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}
