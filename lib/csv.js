// Orders as spreadsheet rows. Shared by the server (orders.csv) and the orders page (download).
export const ORDER_FIELDS = ["order", "placed", "name", "location", "number", "payment", "items", "total"];

// A leading = + - @ would make Excel run the cell as a formula, so it is kept as text.
export const cell = (v) => {
  const s = String(v ?? "").replace(/^([=+\-@\t\r])/, "'$1");
  return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
};
export const csvLine = (row) => ORDER_FIELDS.map((k) => cell(row[k])).join(",");
export const toCsv = (rows) => "\uFEFF" + [ORDER_FIELDS.join(","), ...rows.map(csvLine)].join("\r\n") + "\r\n";
