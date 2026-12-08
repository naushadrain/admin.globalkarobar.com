import { TrendingDown, TrendingUp } from "lucide-react";
import type { ReactNode } from "react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { formatCompact, formatNumber, useCountUp } from "./format";


export function Panel({ title, subtitle, action, children, className = "" }: {
    title: string;
    subtitle?: string;
    action?: ReactNode;
    children: ReactNode;
    className?: string;
}) {
    return (
        <section className={`rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 ${className}`}>
            <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
                <div>
                    <h2 className="text-base font-semibold text-gray-900">{title}</h2>
                    {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
                </div>
                {action}
            </div>
            {children}
        </section>
    );
}

export function TrendPill({ trend }: { trend: number }) {
    const up = trend >= 0;
    return (
        <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-semibold ${up ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
            {up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(trend)}%
        </span>
    );
}

export function Avatar({ name, className = "" }: { name: string; className?: string }) {
    const initials = name.split(" ").map(part => part[0]).slice(0, 2).join("").toUpperCase();
    const palette = ["bg-orange-100 text-orange-700", "bg-blue-100 text-blue-700", "bg-emerald-100 text-emerald-700", "bg-violet-100 text-violet-700", "bg-rose-100 text-rose-700", "bg-amber-100 text-amber-700"];
    const color = palette[name.length % palette.length];
    return (
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${color} ${className}`}>
            {initials}
        </span>
    );
}


export function KpiCard({ id, title, value, prefix = "", trend, hint, spark, icon, accent, loading }: {
    id: string;
    title: string;
    value: number;
    prefix?: string;
    trend?: number | null;
    hint: string;
    spark?: number[];
    icon: ReactNode;
    accent: { bg: string; text: string; stroke: string };
    loading?: boolean;
}) {
    const animated = useCountUp(value);
    const gradientId = `spark-${id}`;

    return (
        <div className="relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-start justify-between gap-2">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${accent.bg} ${accent.text}`}>{icon}</div>
                {trend !== undefined && trend !== null && <TrendPill trend={trend} />}
            </div>
            <p className="mt-3 text-xs font-medium text-gray-500">{title}</p>
            {loading ? (
                <div className="mt-1 h-7 w-24 animate-pulse rounded-md bg-gray-100" />
            ) : (
                <p className="mt-0.5 text-xl font-bold tracking-tight text-gray-900 tabular-nums" title={`${prefix}${formatNumber(value)}`}>
                    {prefix}{value >= 100000 ? formatCompact(animated) : formatNumber(animated)}
                </p>
            )}
            <p className="truncate text-[11px] text-gray-400">{hint}</p>
            <div className="mt-2 h-10">
                {spark && spark.length > 1 && (
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={spark.map((v, i) => ({ i, v }))} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
                            <defs>
                                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor={accent.stroke} stopOpacity={0.35} />
                                    <stop offset="100%" stopColor={accent.stroke} stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <Area type="monotone" dataKey="v" stroke={accent.stroke} strokeWidth={2} fill={`url(#${gradientId})`} isAnimationActive={false} />
                        </AreaChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
}

const STATUS_STYLES: Record<string, { label: string; className: string }> = {
    PENDING: { label: "Pending", className: "bg-amber-50 text-amber-700 ring-amber-200" },
    CONFIRMED: { label: "Confirmed", className: "bg-blue-50 text-blue-700 ring-blue-200" },
    SHIPPED: { label: "Shipped", className: "bg-indigo-50 text-indigo-700 ring-indigo-200" },
    DELIVERED: { label: "Delivered", className: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
    COMPLETED: { label: "Completed", className: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
    CANCELLED: { label: "Cancelled", className: "bg-rose-50 text-rose-700 ring-rose-200" },
    RETURNED: { label: "Returned", className: "bg-gray-100 text-gray-700 ring-gray-200" },
    PAID: { label: "Paid", className: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
    FAILED: { label: "Failed", className: "bg-rose-50 text-rose-700 ring-rose-200" },
};

export function StatusBadge({ status }: { status?: string }) {
    const config = STATUS_STYLES[(status || "").toUpperCase()];
    return (
        <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${config?.className || "bg-gray-100 text-gray-700 ring-gray-200"}`}>
            {config?.label || status || "N/A"}
        </span>
    );
}
