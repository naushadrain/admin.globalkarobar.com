import {
  ArrowRight,
  Ban,
  CalendarDays,
  CheckCircle2,
  Clock,
  PackagePlus,
  ShoppingBag,
  ShoppingCart,
  User,
  Wallet,
} from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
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
} from 'recharts';
import { TOKEN_NAME } from '../../constant/constant';
import { ENDPOINT } from "../../constant/endpoint";
import type { IDashboard } from "../../interface/dashboard.interface";
import type { IOrder, IOrderResp } from '../../interface/order.interface';
import useFetchData from "../../services/query";
import { decodeToken } from '../../utils/validateToken';
import { formatCompact, formatNumber, formatRs, useCountUp } from './shared/format';
import { Avatar, Panel, TrendPill } from './shared/widgets';


const BRAND = "#f85606";

const DELIVERY_STATUS_STYLES: Record<string, { label: string; className: string }> = {
  PENDING: { label: "Pending", className: "bg-amber-50 text-amber-700 ring-amber-200" },
  CONFIRMED: { label: "Confirmed", className: "bg-blue-50 text-blue-700 ring-blue-200" },
  SHIPPED: { label: "Shipped", className: "bg-indigo-50 text-indigo-700 ring-indigo-200" },
  DELIVERED: { label: "Delivered", className: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  CANCELLED: { label: "Cancelled", className: "bg-rose-50 text-rose-700 ring-rose-200" },
  RETURNED: { label: "Returned", className: "bg-gray-100 text-gray-700 ring-gray-200" },
};

const StatusBadge = ({ status }: { status: string }) => {
  const config = DELIVERY_STATUS_STYLES[status?.toUpperCase()];
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${config?.className || "bg-gray-100 text-gray-700 ring-gray-200"}`}>
      {config?.label || status || "N/A"}
    </span>
  );
};

const orderAmount = (order: IOrder) => order.payableAmount || order.totalAmount || (order.mrpRate || 0) * (order.quantity || 0);

const timeAgo = (date: string) => {
  const minutes = Math.round((Date.now() - new Date(date).getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  return new Date(date).toLocaleDateString();
};

const greeting = (date: Date) => {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const chartTooltipStyle = {
  borderRadius: 12,
  border: "1px solid #f1f5f9",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
  fontSize: 12,
};

function StatTile({ title, value, icon, accent, trend, hint, loading }: {
  title: string;
  value: string;
  icon: ReactNode;
  accent: string;
  trend?: number | null;
  hint: string;
  loading: boolean;
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${accent}`}>{icon}</span>
        {trend !== undefined && trend !== null && <TrendPill trend={trend} />}
      </div>
      <p className="mt-3 text-xs font-medium text-gray-500">{title}</p>
      {loading ? (
        <div className="mt-1 h-7 w-24 animate-pulse rounded-md bg-gray-100" />
      ) : (
        <p className="mt-0.5 text-xl font-bold tracking-tight text-gray-900 tabular-nums">{value}</p>
      )}
      <p className="text-[11px] text-gray-400">{hint}</p>
    </div>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { data: dashboardData, isLoading: isDashboardLoading } = useFetchData<IDashboard>(ENDPOINT.dashboard, ENDPOINT.dashboard);
  const { data: orderData, isLoading: isOrdersLoading } = useFetchData<IOrderResp>(ENDPOINT.order, `${ENDPOINT.order}?page=1&limit=50`);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const clock = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(clock);
  }, []);

  const user = decodeToken(localStorage.getItem(TOKEN_NAME) || "");
  const orders = dashboardData?.orders;
  const recentOrdersList = useMemo(() => orderData?.data || [], [orderData]);
  const recentOrders = recentOrdersList.slice(0, 6);
  const organizationName = recentOrdersList[0]?.organization?.organizationName;

  const animatedRevenue = useCountUp(orders?.myrevenue || 0);
  const animatedOrders = useCountUp(orders?.myOrderCount || 0);

  // Vendor-specific numbers come from the my* fields; the other order counts are marketplace-wide
  const myOrderCount = orders?.myOrderCount || 0;
  const myStatus = [
    { name: "Completed", value: orders?.myOrderCompletedOrderCount || 0, color: "#10b981" },
    { name: "Pending", value: orders?.myOrderPendingOrderCount || 0, color: "#f59e0b" },
    { name: "Cancelled", value: orders?.myOrderCancelledOrderCount || 0, color: "#ef4444" },
  ];
  const myStatusTotal = myStatus.reduce((sum, item) => sum + item.value, 0);
  const completionRate = myStatusTotal ? Math.round((myStatus[0].value / myStatusTotal) * 100) : 0;
  const share = (value: number) => myOrderCount ? `${Math.round((value / myOrderCount) * 100)}% of your orders` : "No orders yet";

  const stats = [
    {
      title: "Avg. Order Value",
      value: formatRs(myOrderCount ? Math.round((orders?.myrevenue || 0) / myOrderCount) : 0),
      icon: <Wallet size={20} />,
      accent: "bg-orange-50 text-orange-600",
      hint: myOrderCount ? `Across ${formatNumber(myOrderCount)} orders` : "No orders yet",
    },
    {
      title: "Pending Orders",
      value: formatNumber(myStatus[1].value),
      icon: <Clock size={20} />,
      accent: "bg-amber-50 text-amber-600",
      hint: share(myStatus[1].value),
    },
    {
      title: "Completed Orders",
      value: formatNumber(myStatus[0].value),
      icon: <CheckCircle2 size={20} />,
      accent: "bg-emerald-50 text-emerald-600",
      hint: share(myStatus[0].value),
    },
    {
      title: "Cancelled Orders",
      value: formatNumber(myStatus[2].value),
      icon: <Ban size={20} />,
      accent: "bg-rose-50 text-rose-600",
      hint: share(myStatus[2].value),
    },
  ];

  const weeklyComparison = [
    { name: "Orders", "This week": orders?.thisWeekOrderCount || 0, "Last week": orders?.previousWeekOrderCount || 0 },
    { name: "Pending", "This week": orders?.thisWeekPendingOrderCount || 0, "Last week": orders?.previousWeekPendingOrderCount || 0 },
    { name: "Completed", "This week": orders?.thisWeekCompletedOrderCount || 0, "Last week": orders?.previousWeekCompletedOrderCount || 0 },
    { name: "Cancelled", "This week": orders?.thisWeekCancelledOrderCount || 0, "Last week": orders?.previousWeekCancelledOrderCount || 0 },
  ];

  // Best sellers derived from the latest orders
  const topProducts = useMemo(() => {
    const byProduct = new Map<string, { name: string; image?: string; quantity: number; revenue: number }>();
    recentOrdersList.forEach(order => {
      if (!order.product) return;
      const key = order.product._id || order.product.productName;
      const current = byProduct.get(key) || { name: order.product.productName, image: order.product.images?.[0]?.image, quantity: 0, revenue: 0 };
      current.quantity += order.quantity || 0;
      current.revenue += orderAmount(order);
      byProduct.set(key, current);
    });
    return [...byProduct.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5);
  }, [recentOrdersList]);
  const maxProductQuantity = Math.max(1, ...topProducts.map(product => product.quantity));

  const monthStatus = [
    { title: "Pending", count: orders?.thisMonthPendingOrderCount || 0, icon: <Clock size={18} />, className: "bg-amber-50 text-amber-600", bar: "bg-amber-400" },
    { title: "Completed", count: orders?.thisMonthCompletedOrderCount || 0, icon: <CheckCircle2 size={18} />, className: "bg-emerald-50 text-emerald-600", bar: "bg-emerald-500" },
    { title: "Cancelled", count: orders?.thisMonthCancelledOrderCount || 0, icon: <Ban size={18} />, className: "bg-rose-50 text-rose-600", bar: "bg-rose-500" },
  ];
  const monthOrderTotal = orders?.thisMonthOrderCount || 0;

  const quickActions = [
    { title: "Add Product", icon: <PackagePlus size={18} />, route: "/products", className: "bg-orange-50 text-orange-600" },
    { title: "Manage Orders", icon: <ShoppingCart size={18} />, route: "/orders", className: "bg-blue-50 text-blue-600" },
    { title: "My Profile", icon: <User size={18} />, route: "/profile", className: "bg-violet-50 text-violet-600" },
  ];

  return (
    <div className="min-h-screen space-y-5 bg-gray-50/60 p-1 sm:p-2">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#f85606] via-orange-500 to-amber-400 p-5 text-white shadow-lg sm:p-6">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-20 right-40 h-48 w-48 rounded-full bg-white/10" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-medium backdrop-blur">
              <CalendarDays size={14} />
              {now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
            </p>
            <h1 className="text-2xl font-bold sm:text-3xl">{greeting(now)}{organizationName ? `, ${organizationName}` : ""}</h1>
            <p className="mt-1 text-sm text-white/85">Here is how your store is doing{user?.email ? ` · ${user.email}` : ""}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:flex sm:gap-4">
            <div className="rounded-xl bg-white/15 px-4 py-3 backdrop-blur">
              <p className="text-xs text-white/80">Total Revenue</p>
              <p className="text-xl font-bold tabular-nums sm:text-2xl">{isDashboardLoading ? "..." : formatRs(animatedRevenue)}</p>
            </div>
            <div className="rounded-xl bg-white/15 px-4 py-3 backdrop-blur">
              <p className="text-xs text-white/80">Total Orders</p>
              <p className="text-xl font-bold tabular-nums sm:text-2xl">{isDashboardLoading ? "..." : formatNumber(animatedOrders)}</p>
            </div>
          </div>
        </div>
      </section>

      {/* KPI tiles */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(stat => (
          <StatTile key={stat.title} {...stat} loading={isDashboardLoading} />
        ))}
      </div>

      {/* Weekly comparison + this week status */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Panel className="xl:col-span-2" title="Marketplace: This Week vs Last Week" subtitle="Order counts across all vendors">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyComparison} margin={{ top: 10, right: 8, left: 0, bottom: 0 }} barGap={6}>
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

        <Panel title="My Orders by Status" subtitle={`${formatNumber(myStatusTotal)} orders in total`}>
          <div className="relative h-48">
            {myStatusTotal ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={myStatus} dataKey="value" nameKey="name" innerRadius={58} outerRadius={82} paddingAngle={2} stroke="none">
                    {myStatus.map(item => <Cell key={item.name} fill={item.color} />)}
                  </Pie>
                  <Tooltip contentStyle={chartTooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center">
                <div className="h-[164px] w-[164px] rounded-full border-[24px] border-gray-100" />
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-gray-900">{completionRate}%</span>
              <span className="text-xs text-gray-500">Completed</span>
            </div>
          </div>
          <ul className="mt-3 space-y-2">
            {myStatus.map(item => (
              <li key={item.name} className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-1.5 text-sm">
                <span className="flex items-center gap-2 text-gray-600">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.name}
                </span>
                <span className="font-semibold text-gray-900">{formatNumber(item.value)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      {/* Recent orders + today snapshot */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Panel
          className="xl:col-span-2"
          title="Recent Orders"
          subtitle="Your latest customer orders"
          action={
            <button onClick={() => navigate('/orders')} className="flex items-center gap-1 text-xs font-medium text-[#f85606] hover:underline">
              View all <ArrowRight size={14} />
            </button>
          }
        >
          <div className="-mx-4 overflow-x-auto sm:-mx-5">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs uppercase tracking-wide text-gray-400">
                  <th className="px-4 py-2 font-medium sm:px-5">Order</th>
                  <th className="px-2 py-2 font-medium">Customer</th>
                  <th className="px-2 py-2 font-medium">Product</th>
                  <th className="px-2 py-2 text-right font-medium">Amount</th>
                  <th className="px-4 py-2 text-right font-medium sm:px-5">Status</th>
                </tr>
              </thead>
              <tbody>
                {isOrdersLoading ? (
                  Array.from({ length: 4 }, (_, i) => (
                    <tr key={i} className="border-b border-gray-50">
                      <td colSpan={5} className="px-4 py-3 sm:px-5"><div className="h-6 animate-pulse rounded-md bg-gray-100" /></td>
                    </tr>
                  ))
                ) : recentOrders.length ? (
                  recentOrders.map(order => {
                    const customer = order.user?.commonInfo?.personalInfo?.fullName || order.user?.email || "N/A";
                    return (
                      <tr key={order._id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/70">
                        <td className="px-4 py-3 sm:px-5">
                          <p className="font-semibold text-gray-900">{order.orderID || order._id.slice(-6).toUpperCase()}</p>
                          <p className="text-xs text-gray-400">{timeAgo(order.createdAt)}</p>
                        </td>
                        <td className="px-2 py-3">
                          <div className="flex items-center gap-2">
                            <Avatar name={customer} className="!h-7 !w-7 !text-[10px]" />
                            <span className="text-gray-700">{customer}</span>
                          </div>
                        </td>
                        <td className="px-2 py-3">
                          <p className="max-w-[200px] truncate text-gray-700">{order.product?.productName || "N/A"}</p>
                          <p className="text-xs text-gray-400">Qty {order.quantity || 0}</p>
                        </td>
                        <td className="px-2 py-3 text-right font-semibold text-gray-900 tabular-nums">{formatRs(orderAmount(order))}</td>
                        <td className="px-4 py-3 text-right sm:px-5"><StatusBadge status={order.deliveryStatus} /></td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-sm text-gray-400">No orders yet</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="space-y-5">
          <Panel title="Marketplace This Month" subtitle={`${formatNumber(monthOrderTotal)} orders across all vendors`}>
            <ul className="space-y-3">
              {monthStatus.map(item => (
                <li key={item.title} className="flex items-center gap-3">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${item.className}`}>{item.icon}</span>
                  <div className="flex-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">{item.title}</span>
                      <span className="font-semibold text-gray-900">{isDashboardLoading ? "-" : formatNumber(item.count)}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className={`h-full rounded-full ${item.bar} transition-all duration-700`}
                        style={{ width: `${monthOrderTotal ? (item.count / monthOrderTotal) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Quick Actions">
            <div className="grid grid-cols-3 gap-2">
              {quickActions.map(action => (
                <button
                  key={action.title}
                  onClick={() => navigate(action.route)}
                  className="flex flex-col items-center gap-2 rounded-xl border border-gray-100 px-2 py-3 text-xs font-medium text-gray-700 transition hover:border-orange-200 hover:bg-orange-50/40"
                >
                  <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${action.className}`}>{action.icon}</span>
                  {action.title}
                </button>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      {/* Top products */}
      <Panel title="Best Selling Products" subtitle={`From your latest ${formatNumber(recentOrdersList.length)} orders`}>
        {topProducts.length ? (
          <ul className="grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2">
            {topProducts.map((product, index) => (
              <li key={product.name} className="flex items-center gap-3">
                <span className="w-5 text-center text-sm font-bold text-gray-300">{index + 1}</span>
                {product.image ? (
                  <img src={product.image} alt={product.name} className="h-11 w-11 shrink-0 rounded-xl border border-gray-100 object-cover" />
                ) : (
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600"><ShoppingBag size={18} /></span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate text-sm font-medium text-gray-900">{product.name}</p>
                    <p className="shrink-0 text-xs font-semibold text-gray-700">Rs.{formatCompact(product.revenue)}</p>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                      <div className="h-full rounded-full bg-gradient-to-r from-[#f85606] to-amber-400" style={{ width: `${(product.quantity / maxProductQuantity) * 100}%` }} />
                    </div>
                    <span className="text-[11px] text-gray-400">{formatNumber(product.quantity)} sold</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-6 text-center text-sm text-gray-400">{isOrdersLoading ? "Loading..." : "No sales yet"}</p>
        )}
      </Panel>
    </div>
  );
}
