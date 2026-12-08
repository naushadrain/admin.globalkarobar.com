

export type TRANSACTION_TYPE_INVENTORY  = 
| "SALE"
| "PURCHASE"
| "PURCHASERETURN"
| "SALESRETURN"
| "WITHDRAW"
| "RESTOCK"

export type STATUS_TYPE = 
| "ACTIVE"
| "INACTIVE"


export const COMMON_INFO_TYPE = {
  TERMS_AND_CONDITIONS: "Terms and Conditions",
  PRIVACY_POLICY: "Privacy Policy",
  RETURN_POLICY: "Return Policy",
  SHIPPING_INFO: "Shipping Information",
  TRACK_ORDER: "Track Order",
  COOKIE_POLICY: "Cookie Policy",
  TERMS_OF_SERVICE: "Terms of Service",
} as const;
