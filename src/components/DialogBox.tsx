import React from "react";
import CustomButton from "./Button";

interface DialogBoxProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    title: string;
    children: React.ReactNode;
    handleSubmit: () => void;
    isLoading?: boolean;
    color?: string;
    resetForm: () => void;
    showDialog?: boolean;
    resetImage?: unknown;
}

const DialogBox: React.FC<DialogBoxProps> = ({
    open,
    setOpen,
    title,
    children,
    handleSubmit,
    isLoading = false,
    color = "bg-white",
    resetForm,
    showDialog = true,
}) => {
    const handleClose = () => {
        resetForm();
        setOpen(false);
    };

    return (
        <div
            className={`fixed inset-0 z-50 ${open ? "visible" : "invisible"
                } transition-opacity`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
        >
            {/* Overlay */}
            <div
                className={`fixed inset-0 bg-gray-900/50 transition-opacity ${open ? "opacity-100" : "opacity-0"
                    }`}
                onClick={handleClose}
            />

            {/* Right Side Drawer */}
            <div className="fixed inset-0 flex justify-end">
                <div
                    className={`
            relative z-10 h-full
            w-[90vw] sm:w-[420px] md:w-[680px]
            overflow-y-auto shadow-lg
            transform transition-transform duration-300 ease-in-out
            ${open ? "translate-x-0" : "translate-x-full"}
            ${color}
          `}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex h-full flex-col p-6">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-semibold mb-4" id="dialog-title">
                                {title}
                            </h2>
                            <button
                                onClick={handleClose}
                                className="cursor-pointer flex items-center justify-center w-8 h-8 rounded-full
             bg-white shadow-md
             text-red-400 hover:text-red-700
             hover:bg-red-100
             transition"
                                aria-label="Close"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-4 w-4"
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                >
                                    <path
                                        fillRule="evenodd"
                                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                        clipRule="evenodd"
                                    />
                                </svg>
                            </button>

                        </div>

                        <div className="flex-1 mb-6">{children}</div>

                        {showDialog && (
                            <div className="flex justify-end gap-4  py-4">
                                <CustomButton
                                    buttonText="Submit"
                                    onClick={handleSubmit}
                                    loading={isLoading}
                                    bgColor="#1F4399"
                                    color="text-white"
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DialogBox;
