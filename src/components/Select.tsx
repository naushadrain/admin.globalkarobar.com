import React from "react";
import { Tooltip } from "./Tooltip";

interface Option {
    label: string | number;
    value: string | number | boolean;
    disabled?: boolean;
}

interface SelectProps {
    label: string;
    id: string;
    name: string;
    value: string | number | boolean;
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    onBlur?: (e: React.FocusEvent<HTMLSelectElement>) => void;
    options: Option[];
    required?: boolean;
    disabled?: boolean;
    placeholder?: string;
    error?: any;
    touched?: boolean;
}

const Select: React.FC<SelectProps> = ({
    label,
    id,
    name,
    value,
    onChange,
    onBlur,
    options,
    required = false,
    disabled = false,
    placeholder = "Select an option",
    error,
    touched,
}) => {
    const showError = touched && error;

    return (
        <div className="w-full">
            <label htmlFor={id} className="flex gap-1 text-sm font-medium text-gray-700 mb-1">
                {label} {required && <Tooltip label="Required Field">
                    <span className="text-red-500 text-lg">*</span>
                </Tooltip>}
            </label>
            <select
                id={id}
                name={name}
                value={value as any}
                onChange={onChange}
                onBlur={onBlur}
                required={required}
                disabled={disabled}
                aria-invalid={!!showError}
                aria-describedby={showError ? `${id}-error` : undefined}
                className={`w-full rounded-md border text-[12px] px-3 py-1 bg-white focus:outline-none focus:ring-2 ${showError
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-indigo-500'
                    } disabled:opacity-50`}
            >
                <option value="" disabled hidden>
                    {placeholder}
                </option>
                {options.map((option: any) => (
                    <option key={option.value} disabled={option.disabled} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            {showError && (
                <p className="mt-1 text-sm text-red-600" id={`${id}-error`}>
                    {error}
                </p>
            )}
        </div>
    );
};

export default Select;
