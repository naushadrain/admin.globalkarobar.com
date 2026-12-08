import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export const exportToExcel = (
  data: any[],
  fileName: string,
  type: "xlsx" | "csv" = "xlsx"
) => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

  const buffer = XLSX.write(workbook, {
    bookType: type,
    type: "array",
  });

  const blob = new Blob([buffer], {
    type:
      type === "csv"
        ? "text/csv;charset=utf-8;"
        : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  saveAs(blob, `${fileName}.${type}`);
};
