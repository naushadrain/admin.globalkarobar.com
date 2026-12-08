

export const TOKEN_NAME = "GLOBAL_KAROBAR_TOKEN";

// export const API_URL = "http://localhost:9000/api/v1/en";
export const API_URL = "https://api.globalkarobar.com/api/v1/en";


export const USER_ROLE = {
    SUPERADMIN: "SUPERADMIN",
    ADMIN: "ADMIN",
    MANUFACTURER: "MANUFACTURER",
    WHOLESALER: "WHOLESALER",
    RETAILER: "RETAILER",
    IMPORTER: "IMPORTER",
}

export const INVENTORY_TRANSACTION_DATA = [
    { label: "SALE", value: "SALE" },
    { label: "PURCHASE", value: "PURCHASE" },
    { label: "PURCHASERETURN", value: "PURCHASERETURN" },
    { label: "SALESRETURN", value: "SALESRETURN" },
    { label: "WITHDRAW", value: "WITHDRAW" },
    { label: "RESTOCK", value: "RESTOCK" },
]

export const INVENTORY_STATUS_DATA = [
    { label: "Available", value: "Available" },
    { label: "Reserved", value: "Reserved" },
    { label: "Damaged", value: "Damaged" },
    { label: "Expired", value: "Expired" },
    { label: "InTransit", value: "InTransit" },
]

export const DELIVERY_STATUSES = ["PENDING", "SHIPPED", "DELIVERED", "CANCELLED", "RETURNED"];


export const FIREBASE_CONFIG = {
    apiKey: "AIzaSyAIcD7KaZNX0fnkPiBWzVzGnd-mnkctsUU",
    authDomain: "globalkarobar-d213c.firebaseapp.com",
    projectId: "globalkarobar-d213c",
    storageBucket: "globalkarobar-d213c.firebasestorage.app",
    messagingSenderId: "651907353896",
    appId: "1:651907353896:web:726835d5e3cf50016a141d",
    measurementId: "G-CMFGRBJ8HB",
    vapidKey:  "BJ7nbPsofCNvr6mhJvaS-cDXPomnxxxlXa5h3jFWbcDWgjZ1-W1hWH61ujfCnU85ik_lAEkfsLGiDo2Xaf9II_0"
}