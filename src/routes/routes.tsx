import {
    ChartBarStacked,
    Codesandbox,
    Globe2,
    House,
    KeyboardMusic,
    Landmark,
    MessageSquare,
    Receipt,
    ShoppingCart,
    Ticket,
    TicketCheck,
    TrendingUp,
    User,
    Users2
} from "lucide-react";
import type { IRouteItem } from "../interface/global.interface";
import { USER_ROLE } from "../constant/constant";
import BankPageIndex from "../pages/Bank/BankQrPage";
import BrandPageIndex from "../pages/Brand/BrandPageIndex";
import CategoriesPage from "../pages/Categories/CategoriesPage";
import ConversationPage from "../pages/Conversations/ConversationPage";
import AdminDashboardPage from "../pages/Dashboard/AdminDashboard";
import DashboardPage from "../pages/Dashboard/DashboardPage";
import ForgetPassword from "../pages/ForgetPassword/ForgetPassword";
import LoginPage from "../pages/Login/LoginPageIndex";
import OrdersPage from "../pages/Orders/OrdersPage";
import ProductsPage from "../pages/ProductPage/ProductPage";
import TransactionsPage from "../pages/Transactions/TransactionsPage";
import ResetPassword from "../pages/resetPassword/ResetPassword";
import ImporterPageIndex from "../pages/Users/ImporterPage";
import ManufacturerPageIndex from "../pages/Users/Manufacture";
import RetailPageIndex from "../pages/Users/RetailsPage";
import UserForm from "../pages/Users/UserForm";
import AdminPageIndex from "../pages/Users/UserPageIndex";
import WholeSalerPageIndex from "../pages/Users/WholeSalerPage";
import ShowVendorPage from "../pages/Vendor/ShowVendorPage";
import VendorForm from "../pages/Vendor/VendorForm";
import MyProfileForm from "../pages/VendorProfile/KycForm";
import MyProfilePage from "../pages/VendorProfile/VendorProfilePage";
import OTPVerifyPassword from "../pages/VerifyOTP/VerifyOTPPage";
import AboutUsPageIndex from "../pages/Website/AboutUs/AboutUsPageIndex";
import BannerPageIndex from "../pages/Website/Banner/BannerPageIndex";
import ContactUsPageIndex from "../pages/Website/Contactus/ContactUsPageIndex";
import NewsLetterPageIndex from "../pages/Website/NewsLetter/NewsLetterPageIndex";
import PolicyPageIndex from "../pages/Website/Policies/PoliciesPageIndex";
import CouponManagementPage from "../pages/Coupons/CouponPage";
import AssignCouponPage from "../pages/Coupons/AssignCouponPage";
import SocialMediaPage from "../pages/Website/SocialMedia/SocialMediaPage";


export const adminRoutes: IRouteItem[] = [
    {
        type: "item",
        name: "Dashboard",
        key: "dashboard",
        icon: <House size={20} />,
        route: "/dashboard",
        component: <AdminDashboardPage />
    },
    {
        type: "item",
        name: "Brands",
        key: "brands",
        icon: <Codesandbox size={20} />,
        route: "/brands",
        component: <BrandPageIndex />
    },
    {
        type: "item",
        name: "Categories",
        key: "categories",
        icon: <ChartBarStacked size={20} />,
        route: "/categories",
        component: <CategoriesPage />
    },
    {
        type: "item",
        name: "Products",
        key: "products",
        icon: <KeyboardMusic size={20} />,
        route: "/products",
        component: <ProductsPage />
    },

    {
        type: "collapse",
        name: "Website",
        key: "website",
        icon: <Globe2 size={20} />,
        collapse: [
            {
                type: "item",
                name: "Banner",
                key: "banner",
                icon: <TrendingUp size={20} />,
                route: "/banner",
                component: <BannerPageIndex />
            },
            {
                type: "item",
                name: "Contact Us",
                key: "contactus",
                icon: <TrendingUp size={20} />,
                route: "/contactus",
                component: <ContactUsPageIndex />
            },
            {
                type: "item",
                name: "Newsletter",
                key: "newsletter",
                icon: <TrendingUp size={20} />,
                route: "/newsletter",
                component: <NewsLetterPageIndex />
            },
            {
                type: "item",
                name: "About Us",
                key: "aboutus",
                icon: <TrendingUp size={20} />,
                route: "/aboutus",
                component: <AboutUsPageIndex />
            },
            {
                type: "item",
                name: "Social Media",
                key: "socialmedia",
                icon: <TrendingUp size={20} />,
                route: "/socialmedia",
                component: <SocialMediaPage />
            },
            {
                type: "item",
                name: "Policies",
                key: "policies",
                icon: <TrendingUp size={20} />,
                route: "/policies",
                component: <PolicyPageIndex />
            }
        ]
    },

    {
        type: "collapse",
        name: "Users",
        key: "users",
        icon: <Users2 size={20} />,
        collapse: [
            {
                type: "item",
                name: "Admin",
                key: "admin",
                route: "/admin",
                inactiveUserRole: USER_ROLE.ADMIN,
                component: <AdminPageIndex />
            },
            {
                type: "item",
                name: "Buyers", //old varibale name: "Retails"
                key: "retails",
                route: "/retails",
                inactiveUserRole: USER_ROLE.RETAILER,
                component: <RetailPageIndex />
            },
            {
                type: "item",
                name: "Wholesaler",
                key: "wholesaler",
                route: "/wholesaler",
                inactiveUserRole: USER_ROLE.WHOLESALER,
                component: <WholeSalerPageIndex />
            },
            {
                type: "item",
                name: "Manufacturer",
                key: "manufacturer",
                route: "/manufacturer",
                inactiveUserRole: USER_ROLE.MANUFACTURER,
                component: <ManufacturerPageIndex />
            },
            {
                type: "item",
                name: "Importer",
                key: "importer",
                route: "/importer",
                inactiveUserRole: USER_ROLE.IMPORTER,
                component: <ImporterPageIndex />
            },
        ]
    },

    // {
    //     type: "item",
    //     name: "Orders",
    //     key: "orders",
    //     icon: <ShoppingCart size={20} />,
    //     route: "/orders",
    //     component: <OrdersPage />
    // },
    {
        type: "item",
        name: "Orders",
        key: "transactions",
        icon: <Receipt size={20} />,
        route: "/transactions",
        component: <TransactionsPage />
    },
    {
        type: "item",
        name: "Conversations",
        key: "conversations",
        icon: <MessageSquare size={20} />,
        route: "/conversations",
        component: <ConversationPage />
    },
    {
        type: "item",
        name: "Banks",
        key: "banks",
        icon: <Landmark size={20} />,
        route: "/banks",
        component: <BankPageIndex />
    },

       {
        type: "item",
        key: "Coupon",
        name: "Coupon Code",
        icon: <Ticket size={20} />,
        route: "/coupon",
        component: <CouponManagementPage />  
    },
    {
        type: "item",
        key: "assign-coupon",
        name: "Assign Coupon",
        icon: <TicketCheck size={20} />,
        route: "/assign-coupon",
        component: <AssignCouponPage />
    },

    // {
    //     type: "item",
    //     name: "Reports",
    //     key: "reports",
    //     icon: <TrendingUp size={20} />,
    //     route: "/reports",
    //     component: <UnderDevelopment />
    // },
    {
        type: "item",
        component: <ShowVendorPage />,
        key: "show-vendor",
        route: "/vendors/:id"
    },
    {
        type: "item",
        component: <UserForm />,
        key: "user-form",
        route: "/users/form"
    },
    {
        type: "item",
        component: <UserForm />,
        key: "user-form",
        route: "/users/form/:id"
    },
    {
        type: "item",
        component: <VendorForm />,
        key: "vendor-form",
        route: "/vendor/form"
    },
    {
        type: "item",
        component: <VendorForm />,
        key: "vendor-form",
        route: "/vendor/form/:id"
    },

]
export const homeRoutes: IRouteItem[] = [
    {
        type: "item",
        name: "Login",
        key: "login",
        icon: <House size={20} />,
        route: "/login",
        component: <LoginPage />
    },
    {
        type: "item",
        name: "Forget Password",
        key: "forget-password",
        icon: <House size={20} />,
        route: "/forget-password",
        component: <ForgetPassword />
    },
    {
        type: "item",
        name: "Verify OTP",
        key: "verify-otp",
        icon: <House size={20} />,
        route: "/verify-otp",
        component: <OTPVerifyPassword />
    },
    {
        type: "item",
        name: "Reset Password",
        key: "reset-password",
        icon: <House size={20} />,
        route: "/reset-password",
        component: <ResetPassword />
    }

]
export const wholesalerRoutes: IRouteItem[] = [
    {
        type: "item",
        name: "Dashboard",
        key: "dashboard",
        icon: <House size={20} />,
        route: "/dashboard",
        component: <DashboardPage />
    },
    {
        type: "item",
        name: "Products",
        key: "products",
        icon: <KeyboardMusic size={20} />,
        route: "/products",
        component: <ProductsPage />
    },

    {
        type: "item",
        name: "Orders",
        key: "orders",
        icon: <ShoppingCart size={20} />,
        route: "/orders",
        component: <OrdersPage />
    },
    {
        type: "item",
        name: "Profile",
        key: "profile",
        icon: <User size={20} />,
        route: "/profile",
        component: <MyProfilePage />
    },
    {
        type: "item",
        key: "kyc-form",
        route: "/kyc-form/:id",
        component: <MyProfileForm />
    }
]
