import type { TRANSACTION_TYPE_INVENTORY } from "../constant/enum";
import type { IBase, IResponsePagination } from "./global.interface";
import type { IOrganization } from "./organization.interface";
import type { IProduct } from "./product.interface";


export type Status =
  | "Available"
  | "Reserved"
  | "Damaged"
  | "Expired"
  | "InTransit";



export interface IInventoryResp {
  inventory: IInventory[];
  pagination: IResponsePagination;
}


export interface IInventory extends IBase {
  organization: string;
  product: IProduct;
  type: string;
  date: string;
  batchNo?: string;
  transaction?: TRANSACTION_TYPE_INVENTORY;
  quantity: number;
  size?: string;
  color?: string;
  availableQuantity: number;
  reservedQuantity?: number;
  damagedQuantity?: number;
  minimumThreshold?: number;
  purchaseRate?: number;
  mrpRate?: number;
  storageLocation?: string;
  warehouse?: string;
  expireDate?: string;
  manufactureDate?: string;
  status: Status;
  remarks?: string;
}


export interface IWalkInCustomer {
  name?: string;
  contact?: string;
  address?: string;
}

export interface IMainInvoiceController extends IBase {
  inventoryFor: string;
  organization?: IOrganization;
  date: string;
  vatNo?: string;
  invoiceNo: string;
  type?: string;
  predefinedBillNo: string;
  purchasedBy?: string;
  billingAgainst?: string;
  category: string;
  walkInCustomer?: IWalkInCustomer;
  productList: IProduct[];
  totalAmount: number;
  discount: number;
  tax: number;
  payableAmount: number;
  transactionNo: string;
  paymentMethod: string;
  paymentStatus: string;
  deliveryStatus: string;
  bank?: IBank;
  deliveredBy?: string;
  remarks: string;
  isVatApplied: boolean;
}

export interface IBank extends IBase {
  bankName: string;
  bankBranch: string;
  accountHolderName: string;
  accountNumber: string;
  registeredNumber: string;
  bankQR: string;
}