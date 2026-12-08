import React, { useState } from "react";

interface MultiTextProps {
  label?: string;
  id: string;
  name: string;
  values?: string[];
  onChange?: (values: string[]) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string | false;
}

const MultiText: React.FC<MultiTextProps> = ({
  label,
  id,
  name,
  values = [],
  onChange,
  placeholder,
  required = false,
  disabled = false,
  error,
}) => {
  const [inputValue, setInputValue] = useState("");
  const [items, setItems] = useState<string[]>(values);

  const commonClasses = `w-full rounded-md border px-3 py-1 text-[12px] focus:outline-none focus:ring-1 ${
    error
      ? "border-red-500 focus:ring-red-500"
      : "border-gray-300 focus:ring-indigo-500"
  } disabled:opacity-50`;

  const addItem = () => {
    const val = inputValue.trim();
    if (!val || items.includes(val)) return;

    const updated = [...items, val];
    setItems(updated);
    onChange?.(updated);
    setInputValue("");
  };

  const removeItem = (index: number) => {
    const updated = items.filter((_, i) => i !== index);
    setItems(updated);
    onChange?.(updated);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addItem();
    }
  };

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-extrabold text-gray-900 mb-1"
        >
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <div
        className={`${commonClasses} flex flex-wrap gap-1 min-h-[38px] items-center`}
      >
        {items.map((item, index) => (
          <span
            key={index}
            className="flex items-center gap-1 bg-indigo-100 text-indigo-700 text-[11px] px-2 py-0.5 rounded"
          >
            {item}
            {!disabled && (
              <button
                type="button"
                onClick={() => removeItem(index)}
                className="text-red-500 hover:text-red-700"
              >
                ✕
              </button>
            )}
          </span>
        ))}

        <input
          id={id}
          name={name}
          type="text"
          value={inputValue}
          disabled={disabled}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="flex-1 min-w-[120px] border-none outline-none text-[12px]"
        />
      </div>

      {error && <p className="mt-1 text-[12px] text-red-600">{error}</p>}
    </div>
  );
};

export default MultiText;
