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
  const [isDragging, setIsDragging] = React.useState(false);

  const processFile = (file: File) => {
    if (!file) return;
    if (!file.name.endsWith('.xlsx')) {
      alert("Please upload a valid .xlsx file.");
      return;
    }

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

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    processFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-lg">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center shadow-md">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        </div>
        <div>
          <h2 className="text-3xl font-bold text-slate-900">1. Import Excel File</h2>
          <p className="text-slate-600 text-sm mt-1">Upload your .xlsx file to get started</p>
        </div>
      </div>
      
      <div 
        className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 cursor-pointer ${
          isDragging 
            ? 'border-purple-500 bg-purple-50' 
            : 'border-slate-300 bg-slate-50 hover:border-purple-400 hover:bg-purple-50/50'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept=".xlsx"
          onChange={handleFileChange}
          className="hidden"
          id="file-upload"
        />
        <label htmlFor="file-upload" className="cursor-pointer">
          <div className="flex flex-col items-center gap-4">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors ${
              isDragging ? 'bg-purple-500' : 'bg-slate-200'
            }`}>
              <svg className={`w-8 h-8 ${isDragging ? 'text-white' : 'text-slate-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <p className={`text-lg font-semibold mb-1 ${
                isDragging ? 'text-purple-700' : 'text-slate-900'
              }`}>
                {isDragging ? 'Drop your file here' : 'Click to upload or drag and drop'}
              </p>
              <p className="text-sm text-slate-500">
                Excel files (.xlsx) only
              </p>
            </div>
          </div>
        </label>
      </div>
      
      <div className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-xl">
        <p className="text-sm text-slate-700 flex items-start gap-3">
          <svg className="w-5 h-5 flex-shrink-0 mt-0.5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>The first sheet will be parsed and the first row is treated as column headers.</span>
        </p>
      </div>
    </div>
  );
};

export default ExcelUploader;


