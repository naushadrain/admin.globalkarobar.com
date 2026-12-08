import {
    AlertTriangle,
    ArrowRight,
    Banknote,
    Boxes,
    CheckCircle2,
    Clock,
    CreditCard,
    Download,
    PackageCheck,
    PackageX,
    Receipt,
    RefreshCw,
    ShoppingBag,
    ShoppingCart,
    Store,
    Users,
    Wallet,
    XCircle,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { exportToExcel } from "../../utils/exportToExcel";
import { formatCompact, formatNumber, formatRs, useCountUp } from "./shared/format";
import { Avatar, KpiCard, Panel, StatusBadge } from "./shared/widgets";
import { LOW_STOCK_LIMIT, RANGES, amountOf, useAdminDashboardData, type RangeKey } from "./useAdminDashboardData";


const BRAND = "#f85606";

const STATUS_COLORS: Record<string, string> = {
    DELIVERED: "#10b981",
    COMPLETED: "#10b981",
    SHIPPED: "#6366f1",
    PENDING: "#f59e0b",
    CONFIRMED: "#3b82f6",
    CANCELLED: "#ef4444",
    RETURNED: "#94a3b8",
};
const PALETTE = [BRAND, "#22c55e", "#7c3aed", "#0ea5e9", "#f59e0b", "#ec4899"];
const ROLE_COLORS = [BRAND, "#3b82f6", "#8b5cf6", "#10b981", "#0ea5e9"];

const chartTooltipStyle = {
    borderRadius: 12,
    border: "1px solid #f1f5f9",
    boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
    fontSize: 12,
};

const greeting = (date: Date) => {
    const hour = date.getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
};

const timeAgo = (at: number, now: number) => {
    const minutes = Math.max(0, Math.round((now - at) / 60000));
    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.round(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.round(hours / 24)}d ago`;
};

const titleCase = (value: string) => value.charAt(0) + value.slice(1).toLowerCase();

const EmptyState = ({ text }: { text: string }) => (
    <div className="flex h-full min-h-[120px] items-center justify-center text-sm text-gray-400">{text}</div>
);

export default function AdminDashboardPage() {
    const navigate = useNavigate();
    const [range, setRange] = useState<RangeKey>("30D");
    const [salesMetric, setSalesMetric] = useState<"sales" | "orders">("sales");
    const [now, setNow] = useState(() => Date.now());
    const data = useAdminDashboardData(range);
    const { kpis, loading } = data;

    useEffect(() => {
        const clock = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(clock);
    }, []);

    const animatedTodaySales = useCountUp(data.today.sales, 700);
    const animatedTodayOrders = useCountUp(data.today.orders, 700);
    const statusTotal = data.deliveryStatus.reduce((total, item) => total + item.value, 0);
    const delivered = data.deliveryStatus.filter(item => item.name === "DELIVERED" || item.name === "COMPLETED").reduce((total, item) => total + item.value, 0);
    const paymentTotal = data.paymentMethods.reduce((total, item) => total + item.value, 0);
    const maxCategory = Math.max(1, ...data.categories.map(item => item.value));
    const rangeLabel = RANGES.find(item => item.key === range)?.label.toLowerCase();
    const spark = (key: "sales" | "orders") => data.series.map(item => item[key]);
    const nowDate = new Date(now);

    const kpiCards: { id: string; title: string; value: number; prefix?: string; trend?: number | null; hint: string; spark?: number[]; icon: ReactNode; accent: { bg: string; text: string; stroke: string }; loading: boolean }[] = [
        { id: "sales", title: "Total Sales", value: kpis.sales, prefix: "Rs.", trend: kpis.salesTrend, hint: `vs previous ${rangeLabel}`, spark: spark("sales"), icon: <Wallet size={20} />, accent: { bg: "bg-orange-50", text: "text-orange-600", stroke: BRAND }, loading: loading.transactions },
        { id: "orders", title: "Total Orders", value: kpis.orders, trend: kpis.ordersTrend, hint: `vs previous ${rangeLabel}`, spark: spark("orders"), icon: <ShoppingCart size={20} />, accent: { bg: "bg-blue-50", text: "text-blue-600", stroke: "#3b82f6" }, loading: loading.transactions },
        { id: "paid", title: "Payments Received", value: kpis.paid, prefix: "Rs.", hint: `${kpis.paidShare}% of sales collected`, spark: data.series.map(item => item.paid), icon: <Banknote size={20} />, accent: { bg: "bg-emerald-50", text: "text-emerald-600", stroke: "#10b981" }, loading: loading.transactions },
        { id: "aov", title: "Avg. Order Value", value: kpis.aov, prefix: "Rs.", trend: kpis.aovTrend, hint: "per order", spark: data.series.map(item => item.orders ? Math.round(item.sales / item.orders) : 0), icon: <Receipt size={20} />, accent: { bg: "bg-violet-50", text: "text-violet-600", stroke: "#8b5cf6" }, loading: loading.transactions },
        { id: "vendors", title: "Vendors", value: kpis.vendors, hint: "Wholesalers, manufacturers, importers", icon: <Store size={20} />, accent: { bg: "bg-amber-50", text: "text-amber-600", stroke: "#f59e0b" }, loading: loading.dashboard },
        { id: "users", title: "Total Users", value: kpis.users, trend: kpis.retailerTrend, hint: `${formatNumber(kpis.retailers)} retailers · weekly growth`, icon: <Users size={20} />, accent: { bg: "bg-sky-50", text: "text-sky-600", stroke: "#0ea5e9" }, loading: loading.dashboard },
    ];

    const attentionItems = [
        { key: "deliveries", title: "Orders waiting to ship", count: data.attention.pendingDeliveries, icon: <Clock size={18} />, tone: "bg-orange-50 text-orange-600", route: "/transactions" },
        { key: "payments", title: "Payments pending", count: data.attention.pendingPayments, sub: data.attention.pendingPaymentAmount ? `${formatRs(data.attention.pendingPaymentAmount)} to collect` : undefined, icon: <CreditCard size={18} />, tone: "bg-emerald-50 text-emerald-600", route: "/transactions" },
        { key: "failed", title: "Failed payments", count: data.attention.failedPayments, icon: <XCircle size={18} />, tone: "bg-rose-50 text-rose-600", route: "/transactions" },
        { key: "low", title: "Low stock products", count: data.attention.lowStock, sub: `${LOW_STOCK_LIMIT} or fewer left`, icon: <AlertTriangle size={18} />, tone: "bg-amber-50 text-amber-600", route: "/products" },
        { key: "out", title: "Out of stock products", count: data.attention.outOfStock, icon: <PackageX size={18} />, tone: "bg-violet-50 text-violet-600", route: "/products" },
    ];

    const handleExport = () => {
        exportToExcel(data.rangeTransactions.map(item => ({
            "Bill No": item.predefinedBillNo || "",
            "Date": new Date(item.createdAt).toLocaleString(),
            "Category": item.category || "",
            "Items": item.productList?.length || 0,
            "Amount": amountOf(item),
            "Payment Method": item.paymentMethod || "COD",
            "Payment Status": item.paymentStatus || "",
            "Delivery Status": item.deliveryStatus || "",
        })), `dashboard-orders-${range}`);
    };

    return (
        <div className="min-h-screen space-y-5 bg-gray-50/60 p-1 sm:p-2">
            {/* Hero */}
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#f85606] via-orange-500 to-amber-400 p-5 text-white shadow-lg sm:p-6">
                <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
                <div className="pointer-events-none absolute -bottom-20 right-40 h-48 w-48 rounded-full bg-white/10" />
                <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <button
                            onClick={data.refresh}
                            title="Refresh now"
                            className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-medium backdrop-blur transition hover:bg-white/30"
                        >
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-300" />
                            </span>
                            Live · updated {timeAgo(data.updatedAt, now)}
                            <RefreshCw size={12} />
                        </button>
                        <h1 className="text-2xl font-bold sm:text-3xl">{greeting(nowDate)}, Super Admin</h1>
                        <p className="mt-1 text-sm text-white/85">
                            {nowDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
                            {" · "}
                            <span className="tabular-nums">{nowDate.toLocaleTimeString("en-US")}</span>
                        </p>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:flex sm:gap-4">
                        <div className="rounded-xl bg-white/15 px-4 py-3 backdrop-blur">
                            <p className="text-xs text-white/80">Today's Sales</p>
                            <p className="text-xl font-bold tabular-nums sm:text-2xl">{loading.transactions ? "..." : formatRs(animatedTodaySales)}</p>
                        </div>
                        <div className="rounded-xl bg-white/15 px-4 py-3 backdrop-blur">
                            <p className="text-xs text-white/80">Today's Orders</p>
                            <p className="text-xl font-bold tabular-nums sm:text-2xl">{loading.transactions ? "..." : formatNumber(animatedTodayOrders)}</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900">Marketplace Overview</h2>
                    <p className="text-xs text-gray-500">
                        All vendors · {formatNumber(data.totals.transactions)} orders · {formatNumber(data.totals.products)} products
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex rounded-xl border border-gray-200 bg-white p-1 shadow-sm">
                        {RANGES.map(item => (
                            <button
                                key={item.key}
                                onClick={() => setRange(item.key)}
                                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${range === item.key ? "bg-[#f85606] text-white shadow" : "text-gray-600 hover:bg-gray-100"}`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                    <button onClick={handleExport} disabled={!data.rangeTransactions.length} className="btn-outline !rounded-xl !py-2 shadow-sm disabled:opacity-50">
                        <Download size={16} /> <span className="hidden sm:inline">Export</span>
                    </button>
                </div>
            </div>

            {/* KPI cards */}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
                {kpiCards.map(card => <KpiCard key={card.id} {...card} />)}
            </div>

            {/* Sales chart + order status */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                <Panel
                    className="xl:col-span-2"
                    title="Sales Performance"
                    subtitle={salesMetric === "sales" ? "Total sales vs payments received" : "Number of orders"}
                    action={
                        <div className="flex rounded-lg bg-gray-100 p-0.5 text-xs">
                            {(["sales", "orders"] as const).map(metric => (
                                <button
                                    key={metric}
                                    onClick={() => setSalesMetric(metric)}
                                    className={`rounded-md px-3 py-1 font-medium capitalize transition ${salesMetric === metric ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}
                                >
                                    {metric}
                                </button>
                            ))}
                        </div>
                    }
                >
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data.series} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="adminSales" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor={BRAND} stopOpacity={0.3} />
                                        <stop offset="100%" stopColor={BRAND} stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="adminPaid" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                                        <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#94a3b8" }} interval="preserveStartEnd" minTickGap={16} />
                                <YAxis
                                    tickLine={false}
                                    axisLine={false}
                                    width={48}
                                    allowDecimals={false}
                                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                                    tickFormatter={(value) => salesMetric === "sales" ? formatCompact(Number(value)) : `${value}`}
                                />
                                <Tooltip
                                    contentStyle={chartTooltipStyle}
                                    formatter={(value, name) => [
                                        salesMetric === "sales" ? formatRs(Number(value)) : formatNumber(Number(value)),
                                        name === "sales" ? "Total sales" : name === "paid" ? "Payments received" : "Orders",
                                    ]}
                                />
                                {salesMetric === "sales" ? (
                                    <>
                                        <Area type="monotone" dataKey="sales" stroke={BRAND} strokeWidth={2.5} fill="url(#adminSales)" />
                                        <Area type="monotone" dataKey="paid" stroke="#10b981" strokeWidth={2} fill="url(#adminPaid)" />
                                    </>
                                ) : (
                                    <Area type="monotone" dataKey="orders" stroke="#3b82f6" strokeWidth={2.5} fill="#3b82f620" />
                                )}
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Panel>

                <Panel title="Order Status" subtitle={`${formatNumber(statusTotal)} orders in the last ${rangeLabel}`}>
                    <div className="relative h-48">
                        {statusTotal ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={data.deliveryStatus} dataKey="value" nameKey="name" innerRadius={58} outerRadius={82} paddingAngle={2} stroke="none">
                                        {data.deliveryStatus.map(item => <Cell key={item.name} fill={STATUS_COLORS[item.name] || "#cbd5e1"} />)}
                                    </Pie>
                                    <Tooltip contentStyle={chartTooltipStyle} formatter={(value, name) => [formatNumber(Number(value)), titleCase(String(name))]} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex h-full items-center justify-center">
                                <div className="h-[164px] w-[164px] rounded-full border-[24px] border-gray-100" />
                            </div>
                        )}
                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-2xl font-bold text-gray-900">{statusTotal ? Math.round((delivered / statusTotal) * 100) : 0}%</span>
                            <span className="text-xs text-gray-500">Delivered</span>
                        </div>
                    </div>
                    <ul className="mt-3 grid grid-cols-2 gap-2">
                        {(data.deliveryStatus.length ? data.deliveryStatus : [{ name: "PENDING", value: 0 }, { name: "DELIVERED", value: 0 }]).map(item => (
                            <li key={item.name} className="flex items-center justify-between rounded-lg bg-gray-50 px-2.5 py-1.5 text-xs">
                                <span className="flex items-center gap-1.5 text-gray-600">
                                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: STATUS_COLORS[item.name] || "#cbd5e1" }} />
                                    {titleCase(item.name)}
                                </span>
                                <span className="font-semibold text-gray-900">{formatNumber(item.value)}</span>
                            </li>
                        ))}
                    </ul>
                </Panel>
            </div>

            {/* Needs attention + recent orders */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                <Panel title="Needs Your Attention" subtitle="Live counts from orders and products">
                    <ul className="space-y-2">
                        {attentionItems.map(item => (
                            <li key={item.key}>
                                <button
                                    onClick={() => navigate(item.route)}
                                    className="group flex w-full items-center gap-3 rounded-xl border border-gray-100 px-3 py-2.5 text-left transition hover:border-orange-200 hover:bg-orange-50/40"
                                >
                                    <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${item.tone}`}>{item.icon}</span>
                                    <span className="flex-1">
                                        <span className="block text-sm font-medium text-gray-800">{item.title}</span>
                                        {item.sub && <span className="block text-xs text-gray-500">{item.sub}</span>}
                                    </span>
                                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${item.count ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-400"}`}>{formatNumber(item.count)}</span>
                                    <ArrowRight size={16} className="text-gray-300 transition group-hover:translate-x-0.5 group-hover:text-[#f85606]" />
                                </button>
                            </li>
                        ))}
                    </ul>
                </Panel>

                <Panel
                    className="xl:col-span-2"
                    title="Recent Orders"
                    subtitle="Latest orders across all vendors"
                    action={
                        <button onClick={() => navigate("/transactions")} className="flex items-center gap-1 text-xs font-medium text-[#f85606] hover:underline">
                            View all <ArrowRight size={14} />
                        </button>
                    }
                >
                    <div className="-mx-4 overflow-x-auto sm:-mx-5">
                        <table className="w-full min-w-[680px] text-sm">
                            <thead>
                                <tr className="border-b border-gray-100 text-left text-xs uppercase tracking-wide text-gray-400">
                                    <th className="px-4 py-2 font-medium sm:px-5">Bill No</th>
                                    <th className="px-2 py-2 font-medium">Category</th>
                                    <th className="px-2 py-2 font-medium">Payment</th>
                                    <th className="px-2 py-2 text-right font-medium">Amount</th>
                                    <th className="px-2 py-2 text-center font-medium">Paid</th>
                                    <th className="px-4 py-2 text-right font-medium sm:px-5">Delivery</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading.transactions ? (
                                    Array.from({ length: 5 }, (_, i) => (
                                        <tr key={i} className="border-b border-gray-50">
                                            <td colSpan={6} className="px-4 py-3 sm:px-5"><div className="h-6 animate-pulse rounded-md bg-gray-100" /></td>
                                        </tr>
                                    ))
                                ) : data.recentOrders.length ? (
                                    data.recentOrders.map(order => (
                                        <tr key={order._id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/70">
                                            <td className="px-4 py-3 sm:px-5">
                                                <p className="font-semibold text-gray-900">{order.predefinedBillNo || order._id.slice(-6).toUpperCase()}</p>
                                                <p className="text-xs text-gray-400">{timeAgo(new Date(order.createdAt).getTime(), now)} · {order.productList?.length || 0} item(s)</p>
                                            </td>
                                            <td className="px-2 py-3 text-gray-600">{order.category || "-"}</td>
                                            <td className="px-2 py-3 text-gray-600">{order.paymentMethod || "COD"}</td>
                                            <td className="px-2 py-3 text-right font-semibold text-gray-900 tabular-nums">{formatRs(amountOf(order))}</td>
                                            <td className="px-2 py-3 text-center"><StatusBadge status={order.paymentStatus} /></td>
                                            <td className="px-4 py-3 text-right sm:px-5"><StatusBadge status={order.deliveryStatus} /></td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr><td colSpan={6}><EmptyState text="No orders yet" /></td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Panel>
            </div>

            {/* Top vendors + latest activity */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                <Panel className="xl:col-span-2" title="Top Vendors" subtitle="Ranked by sales in the latest orders">
                    {data.topVendors.length ? (
                        <div className="-mx-4 overflow-x-auto sm:-mx-5">
                            <table className="w-full min-w-[560px] text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 text-left text-xs uppercase tracking-wide text-gray-400">
                                        <th className="px-4 py-2 font-medium sm:px-5">#</th>
                                        <th className="px-2 py-2 font-medium">Vendor</th>
                                        <th className="px-2 py-2 text-right font-medium">Orders</th>
                                        <th className="px-2 py-2 text-right font-medium">Sales</th>
                                        <th className="w-40 px-4 py-2 font-medium sm:px-5">Share</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.topVendors.map((vendor, index) => {
                                        const share = data.topVendorTotal ? Math.round((vendor.revenue / data.topVendorTotal) * 100) : 0;
                                        return (
                                            <tr key={vendor.name} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/70">
                                                <td className="px-4 py-3 sm:px-5">
                                                    <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${index === 0 ? "bg-amber-100 text-amber-700" : index === 1 ? "bg-gray-200 text-gray-700" : index === 2 ? "bg-orange-100 text-orange-700" : "bg-gray-50 text-gray-500"}`}>
                                                        {index + 1}
                                                    </span>
                                                </td>
                                                <td className="px-2 py-3">
                                                    <div className="flex items-center gap-2.5">
                                                        <Avatar name={vendor.name} />
                                                        <span className="font-medium text-gray-900">{vendor.name}</span>
                                                    </div>
                                                </td>
                                                <td className="px-2 py-3 text-right text-gray-700 tabular-nums">{formatNumber(vendor.orders)}</td>
                                                <td className="px-2 py-3 text-right font-semibold text-gray-900 tabular-nums">{formatRs(vendor.revenue)}</td>
                                                <td className="px-4 py-3 sm:px-5">
                                                    <div className="flex items-center gap-2">
                                                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                                                            <div className="h-full rounded-full bg-gradient-to-r from-[#f85606] to-amber-400" style={{ width: `${share}%` }} />
                                                        </div>
                                                        <span className="w-9 text-right text-xs text-gray-500">{share}%</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <EmptyState text={loading.orders ? "Loading..." : "No vendor sales yet"} />
                    )}
                </Panel>

                <Panel
                    title="Latest Activity"
                    subtitle="New orders and products"
                    action={
                        <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-600">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> Live
                        </span>
                    }
                >
                    {data.activity.length ? (
                        <ul className="space-y-3">
                            {data.activity.map(item => (
                                <li key={item.id} className="flex items-start gap-3">
                                    <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${item.type === "order" ? "bg-orange-100 text-orange-600" : "bg-blue-100 text-blue-600"}`}>
                                        {item.type === "order" ? <ShoppingBag size={14} /> : <Boxes size={14} />}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium text-gray-800">{item.text}</p>
                                        <p className="truncate text-xs text-gray-500">{item.detail}</p>
                                    </div>
                                    <span className="shrink-0 text-[11px] text-gray-400 tabular-nums">{timeAgo(item.at, now)}</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <EmptyState text={loading.transactions ? "Loading..." : "No activity yet"} />
                    )}
                </Panel>
            </div>

            {/* Products, categories, payments */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3">
                <Panel title="Best Selling Products" subtitle="Units sold and stock left">
                    {data.topProducts.length ? (
                        <ul className="space-y-3.5">
                            {data.topProducts.map(product => {
                                const stock = product.stockCount;
                                const lowStock = stock !== undefined && stock <= LOW_STOCK_LIMIT;
                                return (
                                    <li key={product._id} className="flex items-center gap-3">
                                        {product.images?.[0]?.image ? (
                                            <img src={product.images[0].image} alt={product.productName} className="h-10 w-10 shrink-0 rounded-xl border border-gray-100 object-cover" />
                                        ) : (
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-100 to-amber-50 text-orange-600"><PackageCheck size={18} /></span>
                                        )}
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-baseline justify-between gap-2">
                                                <p className="truncate text-sm font-medium text-gray-900">{product.productName}</p>
                                                <p className="shrink-0 text-xs font-semibold text-gray-700">{formatNumber(product.totalSold || 0)} sold</p>
                                            </div>
                                            <p className="text-[11px] text-gray-400">
                                                {product.category?.name || "Uncategorized"} · {formatRs(product.mrpRate || 0)} each
                                                {stock !== undefined && (
                                                    <span className={lowStock ? "font-semibold text-rose-600" : ""}> · {stock === 0 ? "Out of stock" : `${formatNumber(stock)} in stock`}</span>
                                                )}
                                            </p>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <EmptyState text={loading.products ? "Loading..." : "No sales yet"} />
                    )}
                </Panel>

                <Panel title="Sales by Category" subtitle={`Share of sales in the last ${rangeLabel}`}>
                    {data.categories.length ? (
                        <ul className="space-y-4">
                            {data.categories.map((category, index) => (
                                <li key={category.name}>
                                    <div className="mb-1 flex justify-between gap-2 text-sm">
                                        <span className="truncate text-gray-700">{category.name}</span>
                                        <span className="shrink-0 font-semibold text-gray-900">Rs.{formatCompact(category.value)}</span>
                                    </div>
                                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-[#f85606] to-amber-400 transition-all duration-700"
                                            style={{ width: `${(category.value / maxCategory) * 100}%`, opacity: 1 - index * 0.11 }}
                                        />
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <EmptyState text={loading.transactions ? "Loading..." : "No sales in this period"} />
                    )}
                </Panel>

                <Panel title="Payment Methods" subtitle={`Share of orders in the last ${rangeLabel}`} className="lg:col-span-2 xl:col-span-1">
                    {paymentTotal ? (
                        <>
                            <div className="flex flex-col items-center gap-4 sm:flex-row xl:flex-col 2xl:flex-row">
                                <div className="h-40 w-40 shrink-0">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie data={data.paymentMethods} dataKey="value" nameKey="name" innerRadius={44} outerRadius={70} paddingAngle={3} stroke="none">
                                                {data.paymentMethods.map((item, index) => <Cell key={item.name} fill={PALETTE[index % PALETTE.length]} />)}
                                            </Pie>
                                            <Tooltip contentStyle={chartTooltipStyle} formatter={(value) => `${formatNumber(Number(value))} orders`} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <ul className="w-full space-y-2">
                                    {data.paymentMethods.map((item, index) => (
                                        <li key={item.name} className="flex items-center justify-between text-sm">
                                            <span className="flex items-center gap-2 text-gray-600">
                                                <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: PALETTE[index % PALETTE.length] }} />
                                                {item.name}
                                            </span>
                                            <span className="font-semibold text-gray-900">{Math.round((item.value / paymentTotal) * 100)}%</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                                <CheckCircle2 size={16} /> {kpis.paidShare}% of sales value already collected
                            </div>
                        </>
                    ) : (
                        <EmptyState text={loading.transactions ? "Loading..." : "No orders in this period"} />
                    )}
                </Panel>
            </div>

            {/* Weekly comparison + users by role */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                <Panel className="xl:col-span-2" title="This Week vs Last Week" subtitle="Order counts by status">
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.weekly} margin={{ top: 10, right: 8, left: 0, bottom: 0 }} barGap={6}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
                                <YAxis tickLine={false} axisLine={false} width={40} allowDecimals={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                                <Tooltip contentStyle={chartTooltipStyle} cursor={{ fill: "#f8fafc" }} />
                                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                                <Bar dataKey="This week" fill={BRAND} radius={[6, 6, 0, 0]} maxBarSize={36} />
                                <Bar dataKey="Last week" fill="#cbd5e1" radius={[6, 6, 0, 0]} maxBarSize={36} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Panel>

                <Panel title="Users by Role" subtitle={`${formatNumber(kpis.users)} registered users`}>
                    <div className="h-56">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.usersByRole} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                                <XAxis type="number" hide allowDecimals={false} />
                                <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} width={92} tick={{ fontSize: 12, fill: "#475569" }} />
                                <Tooltip contentStyle={chartTooltipStyle} cursor={{ fill: "#f8fafc" }} formatter={(value) => [formatNumber(Number(value)), "Users"]} />
                                <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={22}>
                                    {data.usersByRole.map((item, index) => <Cell key={item.name} fill={ROLE_COLORS[index % ROLE_COLORS.length]} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                        <div className="rounded-xl bg-gray-50 p-3">
                            <p className="text-xs text-gray-500">New retailers this week</p>
                            <p className="text-lg font-bold text-gray-900">{formatNumber(kpis.newRetailers)}</p>
                        </div>
                        <div className="rounded-xl bg-gray-50 p-3">
                            <p className="text-xs text-gray-500">Vendors</p>
                            <p className="text-lg font-bold text-gray-900">{formatNumber(kpis.vendors)}</p>
                        </div>
                    </div>
                </Panel>
            </div>
        </div>
    );
}
