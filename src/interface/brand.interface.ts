import type { IResponsePagination } from "./global.interface";


export interface IBrandResponse{
    brands: IBrand[],
    pagination: IResponsePagination
}


export interface IBrand{
    _id: string;
    name: string;
    logo: string;
    isActive: boolean;
    isDeleted: boolean;
    createdBy: string;
    updatedBy: string;
}