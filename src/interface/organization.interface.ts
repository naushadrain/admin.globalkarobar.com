import type { IBase } from "./global.interface";


export interface IOrganization extends IBase {
    organizationName: string;
    address: string;
    owner: string;
    contactNo: string;
    email: string;
    website: string;
    organizationLogo: string;
    responseTime: string;
    organizationType: string;
    yearOfExperience: number;
    yearFounded: string;
    totalStaff: number;
    PAN: string;
    establishedDate: string;
}