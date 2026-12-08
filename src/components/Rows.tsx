import {
  alignMap,
  BuildResponsiveClasses,
  gapMap,
  justifyMap,
  type IColumnsAndRowsProps,
} from "./Columns";

const gridDirectionMap = {
  row: "grid-flow-col",
  col: "grid-flow-row",
};

export const Row: React.FC<IColumnsAndRowsProps> = ({
  children,
  className = "",
  gap = "4",
  align = "center",
  justify = "start",
  wrap = false,
  direction = "row",
}) => {
  return (
    <div
      className={`
        grid
        ${BuildResponsiveClasses(direction, gridDirectionMap)}
        ${BuildResponsiveClasses(gap, gapMap)}
        ${BuildResponsiveClasses(align, alignMap, v => `items-${v}`)}
        ${BuildResponsiveClasses(justify, justifyMap, v => `justify-items-${v}`)}
        ${wrap ? "auto-cols-max grid-flow-col" : ""}
        ${className}
      `}
    >
      {children}
    </div>
  );
};
