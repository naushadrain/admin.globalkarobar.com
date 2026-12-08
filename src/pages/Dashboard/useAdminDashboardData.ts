import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ENDPOINT } from "../../constant/endpoint";
import type { IDashboard } from "../../interface/dashboard.interface";
import type { IOrderResp } from "../../interface/order.interface";
import type { IProductResp } from "../../interface/product.interface";
import type { ITransaction, ITransactionResp } from "../../interface/transaction.interface";
import useFetchData from "../../services/query";


export type RangeKey = "7D" | "30D" | "90D";

export const RANGES: { key: RangeKey; label: string; days: number }[] = [
    { key: "7D", label: "7 Days", days: 7 },
    { key: "30D", label: "30 Days", days: 30 },
    { key: "90D", label: "90 Days", days: 90 },
];

// How many of the latest records each list endpoint is asked for
export const SAMPLE_LIMIT = 500;
export const LOW_STOCK_LIMIT = 10;
const AUTO_REFRESH_MS = 60000;
const DAY_MS = 24 * 60 * 60 * 1000;

export const amountOf = (item: { payableAmount?: number; totalAmount?: number }) => item.payableAmount || item.totalAmount || 0;

const startOfDay = (time: number) => {
    const date = new Date(time);
    date.setHours(0, 0, 0, 0);
    return date.getTime();
};

const percentChange = (current: number, previous: number) =>
    previous ? Math.round(((current - previous) / previous) * 1000) / 10 : null;

const groupSum = <T,>(items: T[], keyOf: (item: T) => string, valueOf: (item: T) => number) => {
    const map = new Map<string, number>();
    items.forEach(item => map.set(keyOf(item), (map.get(keyOf(item)) || 0) + valueOf(item)));
    return [...map.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
};

export function useAdminDashboardData(range: RangeKey) {
    const queryClient = useQueryClient();
    const { data: dashboard, isLoading: isDashboardLoading } = useFetchData<IDashboard>(ENDPOINT.dashboard, ENDPOINT.dashboard);
    const { data: transactionData, isLoading: isTransactionsLoading } = useFetchData<ITransactionResp>(ENDPOINT.transactions, `${ENDPOINT.transactions}?page=1&limit=${SAMPLE_LIMIT}`);
    const { data: orderData, isLoading: isOrdersLoading } = useFetchData<IOrderResp>(ENDPOINT.order, `${ENDPOINT.order}?page=1&limit=${SAMPLE_LIMIT}`);
    const { data: productData, isLoading: isProductsLoading } = useFetchData<IProductResp>(ENDPOINT.myproducts, `${ENDPOINT.myproducts}?page=1&limit=${SAMPLE_LIMIT}`);

    // Auto refresh so the dashboard stays current without reloading the page
    const [updatedAt, setUpdatedAt] = useState(() => Date.now());
    const refresh = useCallback(() => {
        [ENDPOINT.dashboard, ENDPOINT.transactions, ENDPOINT.order, ENDPOINT.myproducts].forEach(key =>
            queryClient.invalidateQueries({ queryKey: [key] })
        );
        setUpdatedAt(Date.now());
    }, [queryClient]);
    useEffect(() => {
        const timer = setInterval(refresh, AUTO_REFRESH_MS);
        return () => clearInterval(timer);
    }, [refresh]);

    const transactions = useMemo(
        () => [...(transactionData?.invoices || [])].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
        [transactionData]
    );
    const orders = useMemo(() => orderData?.data || [], [orderData]);
    const products = useMemo(() => productData?.products || [], [productData]);

    const data = useMemo(() => {
        const days = RANGES.find(item => item.key === range)?.days || 30;
        const todayStart = startOfDay(updatedAt);
        const rangeStart = todayStart - (days - 1) * DAY_MS;
        const previousStart = rangeStart - days * DAY_MS;
        const timeOf = (item: ITransaction) => new Date(item.createdAt).getTime();

        const inRange = transactions.filter(item => timeOf(item) >= rangeStart);
        const inPrevious = transactions.filter(item => timeOf(item) >= previousStart && timeOf(item) < rangeStart);
        const today = transactions.filter(item => timeOf(item) >= todayStart);

        const sum = (items: ITransaction[]) => items.reduce((total, item) => total + amountOf(item), 0);
        const sales = sum(inRange);
        const previousSales = sum(inPrevious);
        const paid = sum(inRange.filter(item => item.paymentStatus === "PAID"));
        const aov = inRange.length ? Math.round(sales / inRange.length) : 0;
        const previousAov = inPrevious.length ? Math.round(previousSales / inPrevious.length) : 0;

        // Daily buckets (weekly for 90 days) for the sales chart and sparklines
        const bucketDays = days > 30 ? 7 : 1;
        const bucketCount = Math.ceil(days / bucketDays);
        const series = Array.from({ length: bucketCount }, (_, index) => {
            const start = rangeStart + index * bucketDays * DAY_MS;
            const date = new Date(start);
            return {
                start,
                label: bucketDays === 1
                    ? date.toLocaleDateString("en-US", days === 7 ? { weekday: "short" } : { day: "numeric", month: "short" })
                    : `Wk ${date.toLocaleDateString("en-US", { day: "numeric", month: "short" })}`,
                sales: 0,
                paid: 0,
                orders: 0,
            };
        });
        inRange.forEach(item => {
            const bucket = series[Math.min(bucketCount - 1, Math.floor((timeOf(item) - rangeStart) / (bucketDays * DAY_MS)))];
            if (!bucket) return;
            bucket.sales += amountOf(item);
            bucket.orders += 1;
            if (item.paymentStatus === "PAID") bucket.paid += amountOf(item);
        });

        const usersByRole = dashboard?.users?.usersByRole;
        const vendorCount = (usersByRole?.WHOLESALER || 0) + (usersByRole?.MANUFACTURER || 0) + (usersByRole?.IMPORTER || 0);

        const vendorMap = new Map<string, { name: string; orders: number; revenue: number }>();
        orders.forEach(order => {
            const organization = order.organization;
            if (!organization) return;
            const key = organization._id || organization.organizationName;
            const current = vendorMap.get(key) || { name: organization.organizationName || "Unknown vendor", orders: 0, revenue: 0 };
            current.orders += 1;
            current.revenue += order.payableAmount || order.totalAmount || (order.mrpRate || 0) * (order.quantity || 0);
            vendorMap.set(key, current);
        });
        const topVendors = [...vendorMap.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
        const topVendorTotal = [...vendorMap.values()].reduce((total, vendor) => total + vendor.revenue, 0);

        const topProducts = [...products]
            .filter(product => (product.totalSold || 0) > 0)
            .sort((a, b) => (b.totalSold || 0) - (a.totalSold || 0))
            .slice(0, 5);
        const lowStock = products.filter(product => product.stockCount !== undefined && product.stockCount > 0 && product.stockCount <= LOW_STOCK_LIMIT);
        const outOfStock = products.filter(product => product.stockCount === 0);

        const pendingPayments = transactions.filter(item => item.paymentStatus === "PENDING");
        const activity = [
            ...transactions.slice(0, 10).map(item => ({
                id: `t-${item._id}`,
                type: "order" as const,
                text: `Order ${item.predefinedBillNo || item.transactionNo || item._id.slice(-6).toUpperCase()} placed`,
                detail: `Rs.${amountOf(item).toLocaleString("en-IN")} · ${item.paymentMethod || "COD"}`,
                status: item.deliveryStatus,
                at: timeOf(item),
            })),
            ...[...products].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5).map(product => ({
                id: `p-${product._id}`,
                type: "product" as const,
                text: "New product listed",
                detail: product.productName,
                status: undefined,
                at: new Date(product.createdAt).getTime(),
            })),
        ].filter(item => !Number.isNaN(item.at)).sort((a, b) => b.at - a.at).slice(0, 8);

        return {
            days,
            today: { sales: sum(today), orders: today.length },
            kpis: {
                sales, salesTrend: percentChange(sales, previousSales),
                orders: inRange.length, ordersTrend: percentChange(inRange.length, inPrevious.length),
                aov, aovTrend: percentChange(aov, previousAov),
                paid, paidShare: sales ? Math.round((paid / sales) * 100) : 0,
                vendors: vendorCount,
                users: usersByRole?.TOTAL || 0,
                retailers: usersByRole?.RETAILER || 0,
                newRetailers: dashboard?.users?.recentWeekRetailerCount || 0,
                retailerTrend: percentChange(dashboard?.users?.recentWeekRetailerCount || 0, dashboard?.users?.previousWeekRetailerCount || 0),
            },
            series,
            rangeTransactions: inRange,
            deliveryStatus: groupSum(inRange, item => (item.deliveryStatus || "PENDING").toUpperCase(), () => 1),
            paymentMethods: groupSum(inRange, item => item.paymentMethod || "COD", () => 1),
            categories: groupSum(inRange, item => item.category || "Uncategorized", amountOf).slice(0, 6),
            recentOrders: transactions.slice(0, 6),
            attention: {
                pendingDeliveries: transactions.filter(item => item.deliveryStatus === "PENDING").length,
                pendingPayments: pendingPayments.length,
                pendingPaymentAmount: pendingPayments.reduce((total, item) => total + amountOf(item), 0),
                failedPayments: transactions.filter(item => item.paymentStatus === "FAILED").length,
                lowStock: lowStock.length,
                outOfStock: outOfStock.length,
            },
            topVendors, topVendorTotal,
            topProducts,
            activity,
            usersByRole: [
                { name: "Retailer", value: usersByRole?.RETAILER || 0 },
                { name: "Wholesaler", value: usersByRole?.WHOLESALER || 0 },
                { name: "Manufacturer", value: usersByRole?.MANUFACTURER || 0 },
                { name: "Importer", value: usersByRole?.IMPORTER || 0 },
                { name: "Customer", value: usersByRole?.CUSTOMER || 0 },
            ],
            weekly: [
                { name: "Orders", "This week": dashboard?.orders?.thisWeekOrderCount || 0, "Last week": dashboard?.orders?.previousWeekOrderCount || 0 },
                { name: "Pending", "This week": dashboard?.orders?.thisWeekPendingOrderCount || 0, "Last week": dashboard?.orders?.previousWeekPendingOrderCount || 0 },
                { name: "Completed", "This week": dashboard?.orders?.thisWeekCompletedOrderCount || 0, "Last week": dashboard?.orders?.previousWeekCompletedOrderCount || 0 },
                { name: "Cancelled", "This week": dashboard?.orders?.thisWeekCancelledOrderCount || 0, "Last week": dashboard?.orders?.previousWeekCancelledOrderCount || 0 },
            ],
            totals: {
                transactions: transactionData?.pagination?.total || transactions.length,
                products: productData?.pagination?.total || products.length,
                sampled: transactions.length,
            },
        };
    }, [range, updatedAt, transactions, orders, products, dashboard, transactionData, productData]);

    return {
        ...data,
        loading: {
            dashboard: isDashboardLoading,
            transactions: isTransactionsLoading,
            orders: isOrdersLoading,
            products: isProductsLoading,
        },
        updatedAt,
        refresh,
    };
}
