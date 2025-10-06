export type ExportableData = Record<string, unknown>;

export const convertToCSV = (data: ExportableData[]): string => {
  if (data.length === 0) return "";

  const firstRow = data[0];
  if (!firstRow) return "";

  const headers = Object.keys(firstRow);
  const csvHeaders = headers.join(",");

  const csvRows = data.map((row) => {
    return headers
      .map((header) => {
        const cell = row[header];

        if (cell === null || cell === undefined) return "";

        const cellStr = String(cell).replace(/"/g, '""');

        if (
          cellStr.includes(",") ||
          cellStr.includes("\n") ||
          cellStr.includes('"')
        ) {
          return `"${cellStr}"`;
        }

        return cellStr;
      })
      .join(",");
  });

  return [csvHeaders, ...csvRows].join("\n");
};

export const downloadCSV = (csvContent: string, filename: string) => {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  link.setAttribute("href", url);
  link.setAttribute(
    "download",
    filename.endsWith(".csv") ? filename : `${filename}.csv`
  );
  link.style.visibility = "hidden";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
};
