import type { IResponsePagination } from "./global.interface";


export interface ICategoryResp{
    data: ICategory[]   
    pagination: IResponsePagination
}
export interface ICategory {
    _id: string;
    organization: string;
    name: string;
    details: string;
    logo?: string;
    parentCategory: string;
    isActive: boolean;
    isDeleted: boolean;
    createdBy: string;
    updatedBy: string;
}
