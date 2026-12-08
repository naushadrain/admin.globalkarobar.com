import type { IBrand } from "./brand.interface";
import type { ICategory } from "./category.interface";
import type { IBase, IResponsePagination } from "./global.interface";


export interface IProductResp {
    products: IProduct[];
    pagination: IResponsePagination;
}




export interface IProduct extends IBase {
    _id: string;
    category: ICategory;
    brand: IBrand;
    differenciator: string;
    productName: string;
    productCode: string;
    barcode?: string;
    unitOfMeasure: string;
    visitCount?: number;
    minimumOrderQuantity: number;
    mrpRate: number;
    totalSold: number;
    details: string;
    images: IImages[];
    specifications: IProductSpecification[];
    slug?: string;
    offer?: number;
    valiedUpto?: string;
    stockCount?: number;
}


export interface IImages{
    code: string;
    image: string;
    sizesAvailable: string[];
}

export interface IProductSpecification {
    key: string;
    value: string;
    unit: string;
}