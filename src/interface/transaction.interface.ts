import type { IBase, IResponsePagination } from "./global.interface";

export interface ITransactionResp {
    invoices: ITransaction[];
    pagination: IResponsePagination;
}

export interface ITransaction extends IBase {
    date: string;
    predefinedBillNo: string;
    category: string;
    cartId: string;
    productList: ITransactionProductItem[];
    remarks: string;
    totalAmount: number;
    discount: number;
    tax: number;
    payableAmount: number;
    transactionNo: string;
    transactionImage?: string;
    paymentMethod: string;
    paymentStatus: string;
    deliveryStatus: string;
    isVatApplied: boolean;
    isCouponApplied: boolean;
}

export interface ITransactionProductItem {
    _id: string;
    product: ITransactionProduct;
    mrpRate: number;
    quantity: number;
    totalAmount: number;
    payableAmount: number;
}

export interface ITransactionProduct {
    _id: string;
    organization: string;
    category: string;
    brand: string;
    differenciator: string;
    productName: string;
    slug?: string;
    productCode: string;
    barcode?: string;
    unitOfMeasure: string;
    visitCount?: number;
    minimumOrderQuantity: number;
    oldRate?: number;
    mrpRate: number;
    totalSold?: number;
    stockCount?: number;
    offer?: number;
    rating?: number;
    totalReviews?: number;
    valiedUpto?: string;
    priceAfterOffer?: number;
    details?: string;
    images: ITransactionProductImage[];
}

export interface ITransactionProductImage {
    code: string;
    sizesAvailable: string[];
    image: string;
    _id: string;
}
