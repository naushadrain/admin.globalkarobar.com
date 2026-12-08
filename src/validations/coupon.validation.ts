import { z } from "zod";


// Form inputs arrive as strings; empty means "not filled in"
const numberField = (label: string) =>
    z.preprocess(
        value => (value === "" || value === null || value === undefined ? undefined : Number(value)),
        z.number({ error: issue => issue.input === undefined ? `${label} is required` : `${label} must be a number` })
    );

const dateField = (label: string) =>
    z.string({ error: `${label} is required` })
        .min(1, `${label} is required`)
        .refine(value => !Number.isNaN(new Date(value).getTime()), `${label} is not a valid date`);

export const COUPON_SCHEMA = z
    .object({
        // Optional: the backend generates a code when none is given
        code: z
            .string()
            .trim()
            .refine(value => !value || value.length >= 3, "Coupon code must be at least 3 characters")
            .refine(value => value.length <= 30, "Coupon code must be at most 30 characters")
            .refine(value => !value || /^[A-Za-z0-9_-]+$/.test(value), "Use only letters, numbers, - and _")
            .transform(value => (value ? value.toUpperCase() : undefined)),
        discountValue: numberField("Discount value")
            .pipe(z.number().gt(0, "Discount must be more than 0%").max(100, "Discount cannot be more than 100%")),
        minimumPurchase: numberField("Minimum purchase")
            .pipe(z.number().min(0, "Minimum purchase cannot be negative")),
        startDate: dateField("Start date"),
        endDate: dateField("End date"),
        maxUsage: numberField("Max uses")
            .pipe(z.number().int("Max uses must be a whole number").min(1, "Max uses must be at least 1")),
        maxUsagePerUser: numberField("Max uses per user")
            .pipe(z.number().int("Max uses per user must be a whole number").min(1, "Max uses per user must be at least 1")),
        isActive: z.enum(["true", "false"], { error: "Select a status" }).transform(value => value === "true"),
    })
    .refine(values => new Date(values.endDate) >= new Date(values.startDate), {
        path: ["endDate"],
        message: "End date must be on or after the start date",
    })
    .refine(values => values.maxUsagePerUser <= values.maxUsage, {
        path: ["maxUsagePerUser"],
        message: "Cannot be more than max uses",
    });

export const ASSIGN_COUPON_SCHEMA = z.object({
    coupon: z.string().min(1, "Select a coupon"),
    user: z.string().min(1, "Select a user"),
    // Optional date; empty is sent as undefined
    date: z
        .string()
        .refine(value => !value || !Number.isNaN(new Date(value).getTime()), "Date is not valid")
        .transform(value => value || undefined),
    maxUsage: numberField("Max uses")
        .pipe(z.number().int("Max uses must be a whole number").min(0, "Max uses cannot be negative")),
    isActive: z.enum(["true", "false"], { error: "Select a status" }).transform(value => value === "true"),
});

export type AssignCouponFormValues = z.input<typeof ASSIGN_COUPON_SCHEMA>;

export type CouponFormValues = z.input<typeof COUPON_SCHEMA>;
export type CouponPayload = z.output<typeof COUPON_SCHEMA>;

// Formik `validate` adapter: first zod message per field
export const validateWithZod = <T extends z.ZodType>(schema: T) => (values: unknown) => {
    const result = schema.safeParse(values);
    if (result.success) return {};
    const errors: Record<string, string> = {};
    result.error.issues.forEach(issue => {
        const field = String(issue.path[0] ?? "");
        if (field && !errors[field]) errors[field] = issue.message;
    });
    return errors;
};
