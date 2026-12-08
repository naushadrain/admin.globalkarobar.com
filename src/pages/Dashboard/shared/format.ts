import { useEffect, useRef, useState } from "react";

// Rs. amounts in the Nepali/Indian system: 1,25,000 / 12.5L / 7.8Cr
const trim = (value: string) => value.replace(/\.0+$/, "");
export const formatCompact = (value: number) => {
    if (value >= 10000000) return `${trim((value / 10000000).toFixed(2))}Cr`;
    if (value >= 100000) return `${trim((value / 100000).toFixed(1))}L`;
    if (value >= 1000) return `${trim((value / 1000).toFixed(1))}K`;
    return `${value}`;
};
export const formatNumber = (value: number) => value.toLocaleString("en-IN");
export const formatRs = (value: number) => `Rs.${formatNumber(value)}`;

// Animates a number from its previous value to `target`
export function useCountUp(target: number, duration = 900) {
    const [value, setValue] = useState(target);
    const fromRef = useRef(target);

    useEffect(() => {
        const from = fromRef.current;
        const start = performance.now();
        let frame = 0;
        const tick = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setValue(Math.round(from + (target - from) * eased));
            if (progress < 1) frame = requestAnimationFrame(tick);
            else fromRef.current = target;
        };
        frame = requestAnimationFrame(tick);
        return () => {
            cancelAnimationFrame(frame);
            fromRef.current = target;
        };
    }, [target, duration]);

    return value;
}
