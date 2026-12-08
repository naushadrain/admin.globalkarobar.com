import { useEffect } from "react";
import { CloseIcon } from "../assets/Icon";
import type { IModalProps } from "../interface/global.interface";



const sizeClasses = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-[70vw]',
  full: 'max-w-full',
};

const Modal: React.FC<IModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footerContent,
  size = 'md',
  closeOnOverlayClick = true,
  showCloseButton = true,
  className = '',
  overlayClassName = '',
}) => {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'auto';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      <div
        className={`fixed inset-0 z-50 bg-black/50 bg-opacity-50 transition-opacity ${overlayClassName}`}
        onClick={closeOnOverlayClick ? onClose : undefined}
        aria-hidden="true"
      />

      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
      >
        <div
          className={`relative w-full max-h-[90vh] overflow-y-auto rounded-lg bg-white shadow-xl ${sizeClasses[size]} ${className}`}
          onClick={(e) => e.stopPropagation()}
        >
          {(title || showCloseButton) && (
            <div className="flex items-center justify-between p-4">
              <h2 className="text-xl font-semibold">{title}</h2>
              {showCloseButton && (
                <button
                  onClick={onClose}
                  className="rounded-full p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                  aria-label="Close modal"
                >
                  <CloseIcon  />
                </button>
              )}
            </div>
          )}

          <div className="p-4">{children}</div>

          {footerContent && (
            <div className="border-t p-4">{footerContent}</div>
          )}
        </div>
      </div>
    </>
  );
};

export default Modal;