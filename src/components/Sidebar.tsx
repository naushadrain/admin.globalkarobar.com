import {
    ChevronDown,
    LogOut,
    Menu,
    X
} from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from 'react-router-dom';
import { TOKEN_NAME, USER_ROLE } from "../constant/constant";
import { adminRoutes, wholesalerRoutes } from "../routes/routes";
import { decodeToken } from "../utils/validateToken";
import InactiveUserBadge from "./InactiveUserBadge";




export default function Sidebar({ width = true }: { width?: boolean }) {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [expandedItems, setExpandedItems] = useState<string[]>([]);
    const navigate = useNavigate();


    const toggleExpand = (key: string) => {
        setExpandedItems(prev =>
            prev.includes(key) ? prev.filter(item => item !== key) : [...prev, key]
        );
    };

    const closeMobileMenu = () => setMobileOpen(false);

    const handleLogout = () => {
        toast.success("Logged out successfully");
        localStorage.removeItem(TOKEN_NAME);
        navigate("/login");
        window.location.reload();
    }


    return (
        <>
            {/* Mobile Menu Button */}
            <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden fixed top-4 left-4 z-50 p-2.5 bg-white rounded-xl shadow-lg text-gray-700 border border-gray-100"
            >
                <Menu size={22} />
            </button>

            {/* Mobile Overlay */}
            {mobileOpen && (
                <div
                    className="md:hidden fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
                    onClick={closeMobileMenu}
                />
            )}

            {/* Desktop Sidebar */}
            <div
                className={`hidden md:flex ${width ? "w-64" : "w-20"
                    } h-screen bg-white border-r border-gray-100 flex-col transition-all duration-300 fixed left-0 top-0 z-30 shadow-sm`}
            >
                <SidebarContent
                    width={width}
                    closeMobileMenu={closeMobileMenu}
                    expandedItems={expandedItems}
                    toggleExpand={toggleExpand}
                    handleLogout={handleLogout}
                />
            </div>

            {/* Mobile Sidebar */}
            <div
                className={`md:hidden fixed top-0 left-0 h-full ${width ? "w-72" : "w-20"
                    } bg-white shadow-xl z-50 transform transition-transform duration-300 ${mobileOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <SidebarContent
                    width={width}
                    closeMobileMenu={closeMobileMenu}
                    expandedItems={expandedItems}
                    toggleExpand={toggleExpand}
                    handleLogout={handleLogout}
                />
            </div>

            <div className={`hidden md:block ${width ? "w-64" : "w-20"} shrink-0`} />
        </>
    );
}


interface ISidebarContent {
    width?: boolean;
    closeMobileMenu?: () => void;
    expandedItems?: string[];
    toggleExpand?: (key: string) => void;
    handleLogout?: () => void
}

const SidebarContent = ({ width = true, closeMobileMenu, expandedItems, toggleExpand, handleLogout }: ISidebarContent) => {
    const user = decodeToken(localStorage.getItem(TOKEN_NAME) || "");
    const isAdmin = [
        USER_ROLE.SUPERADMIN,
    ].includes(user?.role as string);

    const isWholesaler = [
        USER_ROLE.WHOLESALER,
        USER_ROLE.MANUFACTURER,
        USER_ROLE.IMPORTER,
        USER_ROLE.ADMIN
    ].includes(user?.role as string);

    const routes = isAdmin
        ? adminRoutes
        : isWholesaler
            ? wholesalerRoutes
            : [];
    return (
        <div className="h-full flex flex-col">
            {/* Logo Section */}
            <div className="p-4 md:p-6 flex items-center justify-between border-b border-gray-100">
                <Link to="/dashboard" className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#f85606] rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold text-lg">G</span>
                    </div>
                    {width && (
                        <h1 className="text-xl font-bold text-gray-800">
                            Global <span className="text-[#f85606]">Karobar</span>
                        </h1>
                    )}
                </Link>
                <button
                    onClick={closeMobileMenu}
                    className="md:hidden text-gray-600 hover:text-gray-800"
                >
                    <X size={24} />
                </button>
            </div>

            {/* Navigation Menu */}
            <nav className="flex-1 mt-4 px-3 space-y-1 overflow-y-auto py-4">
                {
                    routes
                        .map((item) => {
                            const isActive = item.route === location.pathname ||
                                (item.collapse && item.collapse.some(sub => sub.route === location.pathname));
                            if (item.type === "item" && !item.name) return null;

                            if (item.type === "item") {
                                return (
                                    <Link
                                        key={item.key}
                                        to={item.route || "#"}
                                        onClick={closeMobileMenu}
                                        className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm
                                     font-medium transition-colors ${isActive
                                                ? "bg-green-50 text-[#f85606] border border-gray-100"
                                                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                            }`}
                                    >
                                        <div className={`${isActive ? "text-[#f85606]" : "text-gray-400"}`}>
                                            {item.icon}
                                        </div>
                                        {width && <span>{item.name}</span>}
                                    </Link>
                                );
                            }

                            if (item.type === "collapse" && item.collapse) {
                                const isExpanded = expandedItems?.includes(item.key);

                                return (
                                    <div key={item.key} className="space-y-1">
                                        <button
                                            onClick={() => toggleExpand && toggleExpand(item.key)}
                                            className={`flex items-center justify-between w-full px-3 py-3 rounded-lg text-sm
                                            font-medium transition-colors ${isActive
                                                    ? "bg-green-50 text-[#f85606] border border-gray-100"
                                                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                                }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={`${isActive ? "text-[#f85606]" : "text-gray-400"}`}>
                                                    {item.icon}
                                                </div>
                                                {width && <span>{item.name}</span>}
                                            </div>
                                            {width && (
                                                <ChevronDown
                                                    size={16}
                                                    className={`transition-transform duration-200 ${isExpanded ? "rotate-180" : ""
                                                        }`}
                                                />
                                            )}
                                        </button>

                                        {width && isExpanded && (
                                            <div className="ml-9 space-y-1 border-l border-gray-200 pl-3">
                                                {item.collapse.map((subItem) => {
                                                    const isSubActive = location.pathname === subItem.route;
                                                    return (
                                                        <Link
                                                            key={subItem.key}
                                                            to={subItem.route || "#"}
                                                            onClick={closeMobileMenu}
                                                            className={`flex items-center gap-2 px-3 py-2 rounded text-sm
                                                            transition-colors ${isSubActive
                                                                    ? "text-[#f85606] font-medium"
                                                                    : "text-gray-500 hover:text-gray-900"
                                                                }`}
                                                        >
                                                            <div className={`w-1.5 h-1.5 rounded-full ${isSubActive ? "bg-[#f85606]" : "bg-gray-300"
                                                                }`} />
                                                            {subItem.name}
                                                            {subItem.inactiveUserRole && (
                                                                <InactiveUserBadge role={subItem.inactiveUserRole} className="ml-auto" />
                                                            )}
                                                        </Link>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                );
                            }

                            return null;
                        })}
            </nav>

            {/* Logout Section */}
            <div className="p-4 md:p-6 border-t border-gray-100">
                <button
                    onClick={handleLogout}
                    className="flex cursor-pointer items-center justify-center gap-3 w-full px-4 py-3 bg-linear-to-r from-[#f85606] to-[#f85606] text-white rounded-lg text-sm
                      font-medium hover:from-[#f85606] hover:to-[#f85606] transition-all shadow-sm hover:shadow">
                    <LogOut size={18} />
                    {width && <span>Logout</span>}
                </button>
            </div>
        </div>
    )
}
