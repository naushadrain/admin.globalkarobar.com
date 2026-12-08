type ShimmerProps = {
  columnCount: number;
  rowCount?: number;
};

export default function DataTableWithShimmer({
  columnCount,
  rowCount = 5,
}: ShimmerProps) {
  return (
    <>
      {Array.from({ length: rowCount }).map((_, rowIndex) => (
        <tr key={rowIndex} className="animate-pulse">
          {Array.from({ length: columnCount }).map((_, colIndex) => (
            <td key={colIndex} className="px-4 py-4">
              <div className="h-4 w-full rounded bg-gray-200"></div>
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
