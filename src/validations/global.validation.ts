import * as Yup from "yup";


export const BRAND_VALIDATION_SCHEMA = Yup.object().shape({
    name: Yup.string()
        .trim()
        .required("Brand name is required")
        .min(2, "Brand name must be at least 2 characters"),

    isActive: Yup.boolean()
        .required("Status is required"),
});

export const CATEGORY_VALIDATION_SCHEMA = Yup.object().shape({
    name: Yup.string()
        .trim()
        .required("Category name is required")
        .min(2, "Category name must be at least 2 characters")
});

export const PRODUCT_VALIDATION_SCHEMA = Yup.object().shape({
    category: Yup.string()
        .trim()
        .required("Category is required"),
    brand: Yup.string()
        .trim()
        .required("Brand is required"),
    differenciator: Yup.string()
        .trim()
        .required("Differenciator is required")
        .min(2, "Differenciator must be at least 2 characters"),
    productName: Yup.string()
        .trim()
        .required("Product name is required")
        .min(2, "Product name must be at least 2 characters"),

    productCode: Yup.string()
        .trim()
        .required("Product code is required")
        .min(2, "Product code must be at least 2 characters"),
    mrpRate: Yup.number()
        .required("MRP rate is required")
        .min(0, "MRP rate must be at least 0"),
    minimumOrderQuantity: Yup.number()
        .required("Minimum order quantity is required")
        .min(0, "Minimum order quantity must be at least 0"),
});


export const ORGANIZATION_VALIDATION_SCHEMA = Yup.object().shape({
    organizationName: Yup.string()
        .trim()
        .required("Organization name is required")
        .min(2, "Organization name must be at least 2 characters"),

    address: Yup.string()
        .trim()
        .required("Address is required")
        .min(2, "Address must be at least 2 characters"),
    contactNo: Yup.string()
        .matches(/^\d{10}$/, "Contact number must be 10 digits")
        .required("Contact number is required"),
    email: Yup.string()
        .trim()
        .required("Email is required")
        .email("Invalid email address"),
    website: Yup.string()
        .trim()
        .required("Website is required")
        .url("Invalid website URL")
        .optional(),

    organizationLogo: Yup.string().trim().optional(),
    responseTime: Yup.string().trim().optional(),
    organizationType: Yup.string().trim().optional(),
    yearOfExperience: Yup.number().optional(),
    yearFounded: Yup.string().trim().optional(),
    totalStaff: Yup.number().optional(),
    PAN: Yup.string().trim().optional(),
    establishedDate: Yup.string().trim().optional(),

})
export const ADDRESS_SCHEMA = Yup.object({
    contactNo: Yup.string()
        .matches(/^\d{10}$/, "Contact number must be 10 digits")
        .optional(),

    address: Yup.string().trim().optional(),
    city: Yup.string().trim().optional(),
    state: Yup.string().trim().optional(),

    zip: Yup.number()
        .typeError("Zip must be a number")
        .optional(),
});


export const COMMON_INFO_SCHEMA = Yup.object({
    personalInfo: Yup.object({
        fullName: Yup.string()
            .trim()
            .min(2, "Full name must be at least 2 characters")
            .optional(),

        dob: Yup.string()
            .matches(
                /^\d{4}-\d{2}-\d{2}$/,
                "DOB must be in YYYY-MM-DD format"
            )
            .optional(),

        nationality: Yup.string().trim().optional(),

        gender: Yup.number()
            .oneOf([0, 1, 2], "Invalid gender value")
            .optional(),
    }).optional(),

    contactInfo: Yup.object({
        shippingAddress: ADDRESS_SCHEMA.optional(),
        residenceAddress: ADDRESS_SCHEMA.optional(),
    }).optional(),
});

export const USER_VALIDATION_SCHEMA = Yup.object().shape({
    organizationInformation: ORGANIZATION_VALIDATION_SCHEMA,
    email: Yup.string()
        .trim()
        .required("Email is required")
        .email("Invalid email address"),
    password: Yup.string()
        .required("Password is required")
        .min(6, "Password must be at least 6 characters"),
    role: Yup.string()
        .required("Role is required"),

    commonInfo: COMMON_INFO_SCHEMA.optional(),

});


export const INVENTORY_VALIDATION_SCHEMA = Yup.object().shape({
    product: Yup.string()
        .trim()
        .required("Product is required"),
    
    date: Yup.string()
        .trim()
        .required("Date is required"),
    quantity: Yup.number()
        .required("Quantity is required")
        .min(0, "Quantity must be at least 0"),

    status: Yup.string()
        .trim()
        .required("Status is required"),
    
    availableQuantity: Yup.number()
        .required("Available quantity is required")
        .min(0, "Available quantity must be at least 0"),
    
    reservedQuantity: Yup.number()
        .required("Reserved quantity is required")
        .min(0, "Reserved quantity must be at least 0"),
    
    damagedQuantity: Yup.number()
        .required("Damaged quantity is required")
        .min(0, "Damaged quantity must be at least 0"),
    
    minimumThreshold: Yup.number()
        .required("Minimum threshold is required")
        .min(0, "Minimum threshold must be at least 0")
        .optional(),
    
    purchaseRate: Yup.number()
        .required("Purchase rate is required")
        .min(0, "Purchase rate must be at least 0")
        .optional(),
    
});


export const BANK_VALIDATION_SCHEMA = Yup.object().shape({
    bankName: Yup.string()
        .trim()
        .required("Bank name is required"),
    bankBranch: Yup.string()
        .trim()
        .required("Bank branch is required"),
    accountHolderName: Yup.string()
        .trim()
        .required("Account holder name is required"),
    accountNumber: Yup.string()
        .trim()
        .required("Account number is required"),
    registeredNumber: Yup.string()
        .trim()
        .required("Registered number is required"),
});