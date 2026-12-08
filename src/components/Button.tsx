import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    buttonText?: string;
    onClick: () => void;
    disabled?: boolean;
    startIcon?: React.ReactNode;
    endIcon?: React.ReactNode;
    loading?: boolean;
    bgColor?: string;
    color?: string;
    border?: string;
    icon?: React.ReactNode;
}

export default function CustomButton({
    buttonText,
    onClick,
    disabled = false,
    startIcon = null,
    endIcon = null,
    loading = false,
    color = "#ffffff",
    border = "none",
    icon,
    ...rest
}: ButtonProps) {
    return (
        <button
            onClick={onClick}
            disabled={disabled || loading}
            style={{
                color: color || 'white',
                border: border,
                opacity: disabled || loading ? 0.6 : 1,
            }}
            className={`px-4  bg-[#f85606] ${color} py-2 rounded-md  cursor-pointer  flex items-center justify-center gap-2 transition duration-200`}
            {...rest}
        >
            {loading ? (
                <span className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white" />
            ) : (
                <>
                    {startIcon && <span className="mr-1">{startIcon}</span>}
                    {icon && <span className="mr-1">{icon}</span>}
                    <span className="hover:underline" >{buttonText}</span>
                    {endIcon && <span className="ml-1">{endIcon}</span>}
                </>
            )}
        </button>
    );
}
