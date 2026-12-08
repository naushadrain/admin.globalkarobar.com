import type { IBase, IResponsePagination } from "./global.interface";
import type { IOrganization } from "./organization.interface";
import type { IProduct } from "./product.interface";
import type { IUser } from "./user.interface";


export interface IOrderResp extends IBase {
    data: IOrder[];
    pagination: IResponsePagination;
}

export interface IOrder extends IBase {
    organization: IOrganization;
    product: IProduct;
    user: IUser;
    size: string;
    color: string;
    quantity: number;
    mrpRate: number;
    deliveryStatus: string;
    paymentStatus: string;
    totalAmount: number;
    discount: number;
    tax: number;
    payableAmount: number;
    transactionNo: string;
    paymentMethod: string;
    isVatApplied: boolean;
    transactionImage: string;
    orderID: string;
}