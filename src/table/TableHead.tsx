import type { ITableHeader } from "../interface/table.interface";

interface SortProps {
  sortKey: string;
  sortOrder: "asc" | "desc";
  onSort: (key: string) => void;
}


const TableHead = ({ columns, loading, color, textcolor, sortKey,
  sortOrder = "asc",
  onSort, }: ITableHeader & Partial<SortProps>) => {
  return (
    <thead>
      {loading ? (
        <div className="w-full h-4 bg-gray-300 rounded-md animate-pulse"></div>
      ) : (
        <tr className="rounded-sm">
          {columns?.map((item) => (
            <th
              key={item?.key}
              className={`w-auto text-formText font-extrabold text-[12px] ${color || "bg-[#dadde6e8]"
                } ${textcolor || "text-black "} p-2 text-center text-nowrap`}
            >
              <div
                className="flex justify-center items-center gap-1 cursor-pointer"
                onClick={() => onSort?.(item.key)}
              >
                <span className="uppercase font-extrabold text-black ">{item?.title}</span>
                {sortKey === item.key && (
                  <span>{sortOrder === "asc" ? "▲" : "▼"}</span>
                )}
              </div>
            </th>
          ))}
        </tr>
      )}
    </thead>
  );
};

export default TableHead;
