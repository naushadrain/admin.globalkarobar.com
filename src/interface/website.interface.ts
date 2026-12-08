import type { IBase } from "./global.interface";
import type { IPagination } from "./table.interface";



export interface IContactResp{
    data: IContactUs[];
    pagination: IPagination;
}

export interface INewsLetterResp{
    data: INewsLetter[];
    pagination: IPagination;
}

export interface IAboutUsResp{
    data: IAboutUs[];
    pagination: IPagination;
}

export interface IContactUs extends IBase {
    email: string;
    name: string;
    address: string;
    contact: number;
    subject: string;
    message: string;
}


export interface INewsLetter extends IBase {
    email: string;
}


export interface IAboutUs extends IBase {
    title: string;
    content: string;
    imageUrl?: string;
    category?: string;
}

export interface ISocialMedia extends IBase {
    facebookLink?: string;
    twitterLink?: string;
    instagramLink?: string;
    youtubeLink?: string;
}

export interface ISocialMediaResp {
    data: ISocialMedia[];
    pagination: IPagination;
}
