import React from "react";


type Responsive<T> = T | Partial<Record<"sm" | "md" | "lg" | "xl" | "2xl", T>>;

export interface IColumnsAndRowsProps {
    children: React.ReactNode;
    className?: string;

    gap?: Responsive<"0" | "1" | "2" | "3" | "4" | "5" | "6" | "8" | "10" | "12">;
    align?: Responsive<"start" | "center" | "end" | "stretch" | "baseline">;
    justify?: Responsive<"start" | "center" | "end" | "between" | "around" | "evenly">;

    wrap?: Responsive<boolean>;
    direction?: Responsive<"row" | "col">;
}

export const BuildResponsiveClasses = <T extends string | boolean>(
  value: Responsive<T> | undefined,
  map: Record<Extract<T, string>, string>,
  transform?: (val: T) => string
): string => {
  if (!value) return "";

  // non-responsive
  if (typeof value !== "object") {
      if (typeof value === "boolean") {
          return value ? transform?.(value) ?? "" : "";
      }
      return map[value as Extract<T, string>];
  }

  // responsive
  return Object.entries(value)
      .map(([bp, val]) => {
          if (typeof val === "boolean") {
              return val ? `${bp}:${transform?.(val)}` : "";
          }
          return `${bp}:${map[val as Extract<T, string>]}`;
      })
      .join(" ");
};



// eslint-disable-next-line react-refresh/only-export-components
export type Gap = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "8" | "10" | "12";
export type Align = "start" | "center" | "end" | "stretch" | "baseline";
export type Justify =
    | "start"
    | "center"
    | "end"
    | "between"
    | "around"
    | "evenly";





// eslint-disable-next-line react-refresh/only-export-components
export const gapMap: Record<Gap, string> = {
    "0": "gap-0",
    "1": "gap-1",
    "2": "gap-2",
    "3": "gap-3",
    "4": "gap-4",
    "5": "gap-5",
    "6": "gap-6",
    "8": "gap-8",
    "10": "gap-10",
    "12": "gap-12",
};

// eslint-disable-next-line react-refresh/only-export-components
export const alignMap: Record<Align, string> = {
    start: "items-start",
    center: "items-center",
    end: "items-end",
    stretch: "items-stretch",
    baseline: "items-baseline",
};

// eslint-disable-next-line react-refresh/only-export-components
export const justifyMap: Record<Justify, string> = {
    start: "justify-start",
    center: "justify-center",
    end: "justify-end",
    between: "justify-between",
    around: "justify-around",
    evenly: "justify-evenly",
};



export const Column: React.FC<IColumnsAndRowsProps> = ({
    children,
    className = "",
    gap = "4",
    align = "stretch",
    justify = "start",
}) => {
    return (
        <div
            className={`
        flex flex-col
        ${BuildResponsiveClasses(gap, gapMap)}
        ${BuildResponsiveClasses(align, alignMap)}
        ${BuildResponsiveClasses(justify, justifyMap)}
        ${className}
      `}
        >
            {children}
        </div>
    );
};

