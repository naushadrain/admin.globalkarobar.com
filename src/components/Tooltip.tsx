interface TooltipProps {
  label: string;
  children: React.ReactNode;
}

export function Tooltip({ label, children }: TooltipProps) {
  return (
    <div className="relative group flex items-center">
      {children}

      <span
        className="
          absolute bottom-full mb-2
          hidden group-hover:block
          whitespace-nowrap
          rounded bg-gray-800 px-2 py-1
          text-xs text-white
          shadow-lg
        "
      >
        {label}
      </span>
    </div>
  );
}
