import type { IBase, IResponsePagination } from "./global.interface";
import type { IOrganization } from "./organization.interface";


export type UserRole = "SUPERADMIN" | "ADMIN" | "MANUFACTURER" | "WHOLESALER" | "RETAILER" | "CUSTOMER";

export interface IUserResp {
  users: IUser[];
  pagination: IResponsePagination
}

export interface IUser extends IBase {
  email: string;
  password?: string;
  phone?: number;
  userId?: string;
  role: UserRole;
  FCMToken?: string;
  commissionRate?: number;
  isFeatured?: boolean;
  commonInfo?: ICommonInfo;
  financialInfo?: IFinancialInfo;
  identityInformation?: IIdentityInfo;
  organizationInformation?: IOrganization;
  organization?: IOrganization;
}

export interface ICommonInfo {
  personalInfo?: {
    fullName?: string;
    dob?: string;
    nationality?: string;
    gender?: number;
  };
  contactInfo?: {
    shippingAddress?: {
      contactNo?: string;
      address?: string;
      city?: string;
      state?: string;
      zip?: number;
      coordinates?: [number, number];
    };
    residenceAddress?: {
      contactNo?: string;
      address?: string;
      city?: string;
      state?: string;
      zip?: number;
      coordinates?: [number, number];
    };
  };
}

export interface IFinancialInfo {
  clientType?: string;
  taxType?: string;
  taxNo?: string;
  salary?: number;
  accountDetails?: IBankInfo;
}

export interface IBankInfo {
  bankName?: string;
  branchName?: string;
  accountNumber?: string;
  accountHolderName?: string;
  IFSCCode?: string;
}


export interface IDocument {
  documentType?: string;
  documentNumber?: string;
  documentImages?: string[];
}

export interface IIdentityInfo {
  primaryIdNo?: string;
  profileImage?: string;
  identityDocuments?: IDocument[];
}