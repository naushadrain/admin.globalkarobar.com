import type { IBase, IResponsePagination } from "./global.interface";


export interface IBankResponse {
    success: boolean
    banks: IBank[]
    message: string;
    pagination: IResponsePagination
}

export interface IBank extends IBase {
    bankName: string
    bankBranch: string
    accountHolderName: string
    accountNumber: string
    registeredNumber: string
    bankQR: string
}