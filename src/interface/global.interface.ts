import type { ReactNode } from "react";


export interface IAuthContext {
    token: string | null;
    login: (newToken: string) => void;
    logout: () => void;
    setToken: React.Dispatch<React.SetStateAction<string | null>>;
    loading: boolean;
}

export interface ILoginForm {
    username: string;
    password: string;
}


export type ResponseType = {
    success: boolean;
    message: string;
};

export interface IHomeRoute {
    name: string;
    icon?: ReactNode;
    route: string;
    children?: IHomeRoute[];
    key: string;
    component: ReactNode
}

export interface IAdminRoute {
    type: "title" | "collapse" | "item";
    title?: string;
    key: string;
    name?: string;
    collapse?: CollapseItem[];
}
export interface CollapseItem {
    name: string;
    key: string;
    route: string;
    component: ReactNode;
}
export interface IRouteItem {
    type?: "title" | "collapse" | "item";
    key: string;
    title?: string;
    name?: string;
    route?: string;
    component?: ReactNode;
    collapse?: IRouteItem[];
    inactiveUserRole?: string;
    icon?: ReactNode;
}

export interface IHeader {
    title?: string;
    refresh?: () => void;
    printable?: () => void;
    filteredData?: () => void;
    loading?: boolean;
    setOpenModal?: (openModal: boolean) => void;
    listTitle?: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setEditData?: (editData: any) => void;
    hideSearch?: boolean;
    onSearch?: (value: string) => void;
    exportData?: any[];
    importData?: () => void;
    exportFileName?: string
}

export interface IModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
    footerContent?: React.ReactNode;
    size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
    closeOnOverlayClick?: boolean;
    showCloseButton?: boolean;
    className?: string;
    overlayClassName?: string;
}

export interface IBaseProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    title: string;
}



export interface IResponsePagination {
    total: number;
    page: number;
    limit: number;
    pages: number
}


export interface IBase {
    _id: string;
    isActive: boolean;
    isDeleted: boolean;
    createdBy: string;
    updatedBy: string;
    createdAt: string;
    updatedAt: string;
}

export interface ICommonResponse<T> {
    success: boolean;
    message: string;
    data: T[];
}


export interface ICoupon extends IBase {
    code: string;
    discountType: string;
    discountValue?: number;
    maxDiscountAmount?: number;
    minimumPurchase?: number;
    maxUsage?: number;
    usagesCount?: number;
    maxUsagePerUser?: number;
    startDate?: string;
    endDate?: string;
}


export interface IAssignedCoupon {
    _id: string;
    coupon: string | ICoupon;
    user: string | { _id: string; name?: string; email?: string; role?: string; commonInfo?: { personalInfo?: { fullName?: string } } };
    date?: string;
    txdId?: string;
    usagesCount: number;
    maxUsage: number;
    isActive: boolean;
    createdBy: string;
    updatedBy?: string;
    createdAt: string;
    updatedAt: string;
}

export interface IAssignedCouponResp {
    data: IAssignedCoupon[];
    pagination: IResponsePagination;
}
