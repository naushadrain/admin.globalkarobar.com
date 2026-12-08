import toast from "react-hot-toast";


export const showSuccessToast = (message: string) => {
  toast.success(message);
};

export const showErrorToast = (message: string) => {
  toast.error(message);
};

export const showInfoToast = (message: string) => {
  toast(message);
};

export const showWarningToast = (message: string) => {
  toast(message);
};

export const showLoadingToast = (message: string) => {
  toast.loading(message);
};

export const dismissToast = () => {
  toast.dismiss();
};

export const dismissAllToasts = () => {
  toast.dismiss();
};

export const dismissSpecificToast = (toastId: string) => {
  toast.dismiss(toastId);
};
