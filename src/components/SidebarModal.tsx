import { useEffect } from "react";
import { CloseIcon } from "../assets/Icon";
import type { IModalProps } from "../interface/global.interface";

const sizeClasses = {
  sm: "w-80",
  md: "w-96",
  lg: "w-[32rem]",
  xl: "w-[40rem]",
  full: "w-full",
};

const Modal: React.FC<IModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footerContent,
  size = "md",
  closeOnOverlayClick = true,
  showCloseButton = true,
  className = "",
  overlayClassName = "",
}) => {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "auto";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity ${overlayClassName}`}
        onClick={closeOnOverlayClick ? onClose : undefined}
      />

      {/* Right Side Modal */}
      <div className="fixed inset-0 z-50 flex justify-end">
        <div
          className={`
            h-full bg-white shadow-xl
            transform transition-transform duration-300 ease-in-out
            translate-x-0
            ${sizeClasses[size]}
            ${className}
          `}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
        >
          {(title || showCloseButton) && (
            <div className="flex items-center justify-between border-b p-4">
              <h2 className="text-lg font-semibold">{title}</h2>
              {showCloseButton && (
                <button
                  onClick={onClose}
                  className="rounded-full p-1 text-gray-500 hover:bg-gray-100"
                >
                  <CloseIcon />
                </button>
              )}
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-4">{children}</div>

          {footerContent && (
            <div className="border-t p-4">{footerContent}</div>
          )}
        </div>
      </div>
    </>
  );
};

export default Modal;
