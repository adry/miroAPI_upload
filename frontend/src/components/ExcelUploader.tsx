import React from "react";
import * as XLSX from "xlsx";
import { ProductRow } from "../types";

interface ExcelUploaderProps {
  onDataLoaded: (rows: ProductRow[], columns: string[]) => void;
}

// Parse the first sheet of an Excel file into an array of row objects and a list of column names.
function parseWorkbook(data: ArrayBuffer): { rows: ProductRow[]; columns: string[] } {
  const workbook = XLSX.read(data, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];

  // Use header row (first row) as column names, keep all rows as arrays first
  const sheetAsArrays: (string | number | null)[][] = XLSX.utils.sheet_to_json(worksheet, {
    header: 1,
    defval: null,
  });

  const [headerRow, ...dataRows] = sheetAsArrays;
  const columns = (headerRow || []).map((cell) => String(cell ?? "").trim());

  const rows: ProductRow[] = dataRows
    .filter((r) => r && r.length > 0)
    .map((row) => {
      const obj: ProductRow = {};
      columns.forEach((col, index) => {
        obj[col] = row[index] ?? null;
      });
      return obj;
    })
    // Filter out rows that are completely empty so they do not appear in the UI or get sent to Miro
    .filter((row) =>
      Object.values(row).some(
        (value) => value !== null && value !== undefined && String(value).trim().length > 0
      )
    );

  return { rows, columns };
}

const ExcelUploader: React.FC<ExcelUploaderProps> = ({ onDataLoaded }) => {
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const data = e.target?.result;
      if (!data || !(data instanceof ArrayBuffer)) return;
      try {
        const { rows, columns } = parseWorkbook(data);
        onDataLoaded(rows, columns);
      } catch (err) {
        console.error("Failed to parse Excel file", err);
        alert("Failed to parse Excel file. Please make sure it is a valid .xlsx file.");
      }
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200 hover:shadow-xl transition-shadow">
      <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
        📁 1. Import Excel (.xlsx)
      </h2>
      <div className="mb-4">
        <label className="block mb-2 text-sm font-semibold text-slate-700">
          Choose your Excel file
        </label>
        <div className="relative">
          <input
            type="file"
            accept=".xlsx"
            onChange={handleFileChange}
            className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gradient-to-r file:from-blue-600 file:to-purple-600 file:text-white hover:file:from-blue-700 hover:file:to-purple-700 file:cursor-pointer cursor-pointer transition-all"
          />
        </div>
      </div>
      <p className="text-sm text-slate-500 italic flex items-center gap-2">
        <span>💡</span>
        The first sheet will be parsed and the first row is treated as column headers.
      </p>
    </div>
  );
};

export default ExcelUploader;


