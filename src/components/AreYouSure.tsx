import { useRef, useState } from "react";

interface AreYouSureProps {
    title?: string;
    description?: string;
    onConfirm: () => void;
    open: boolean;
    setOpen: React.Dispatch<React.SetStateAction<boolean>>;
    confirmTitle?: string
}


export const AreYouSure = ({
    title = "Delete Confirmation",
    description = "Are you sure you want to delete ?",
    confirmTitle = "Delete",
    onConfirm,
    open,
    setOpen,
}: AreYouSureProps) => {
    const clickSoundRef = useRef<HTMLAudioElement | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const handleConfirm = async () => {
        setIsLoading(true);
        if (clickSoundRef.current) {
            clickSoundRef.current.currentTime = 0;
            clickSoundRef.current.play();
        }

        await new Promise((res) => setTimeout(res, 300)); // Let spinner animate

        onConfirm();
        setOpen(false);
        setIsLoading(false);
    };



    return (
        <div>
            {open && (
                <div className="fixed inset-0 z-50 bg-black/50">
                    <div className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-6 shadow-lg">
                        <h2 className="text-lg font-semibold">{title}</h2>
                        <p className="mt-2 text-sm text-gray-500">{description}</p>
                        <audio ref={clickSoundRef} src="/delete.wav" preload="auto" />

                        <div className="mt-4 flex justify-end space-x-2">
                            <button
                                onClick={() => setOpen(false)}
                                className=" cursor-pointer rounded-md px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirm}
                                className=" cursor-pointer rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500"
                            >
                                {
                                    isLoading ? (
                                        `${confirmTitle}ing...`
                                    ) : (
                                        confirmTitle
                                    )
                                }
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};