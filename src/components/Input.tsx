import React from "react";
import { Tooltip } from "./Tooltip";

interface InputProps {
  label?: string;
  id: string;
  name: string;
  type?: string;
  value?: string | number;
  onChange?: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  onBlur?: (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => void;
  error?: string | false;
  min?: number;
  max?: number;
}

const Input: React.FC<InputProps> = ({
  label,
  id,
  name,
  type = "text",
  value,
  onChange,
  onBlur,
  placeholder,
  required = false,
  disabled = false,
  error,
  min,
  max,
}) => {
  const commonClasses = `w-full rounded-md border px-3 py-1 text-[12px] focus:outline-none focus:ring-1 ${error
      ? "border-red-500 focus:ring-red-500"
      : "border-gray-300 focus:ring-indigo-500"
    } disabled:opacity-50`;

  return (
    <div className="w-full">
      <label htmlFor={id} className="flex gap-1 text-sm font-extrabold text-gray-900 mb-1">
        {label} {required && (
          <Tooltip label="Required Field">
            <span className="text-red-500 text-lg">*</span>
          </Tooltip>
        )}
      </label>

      {type === "textarea" ? (
        <textarea
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          className={commonClasses + " h-24 resize-none"}
        />
      ) : (
        <input
          type={type}
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          min={min}
          max={max}
          className={commonClasses}
        />
      )}

      {error && <p className="mt-1 text-[12px] text-red-600">{error}</p>}
    </div>
  );
};

export default Input;
