import React, { useMemo, useState } from "react";
import axios from "axios";
import ExcelUploader from "./components/ExcelUploader";
import FieldMappingForm from "./components/FieldMappingForm";
import MiroConfigForm from "./components/MiroConfigForm";
import { FieldMapping, LayoutConfig, MiroBoardItemsResponseBody, ProductRow } from "./types";

const defaultMapping: FieldMapping = {
  titleField: "",
  subtitleFields: [],
  descriptionFields: [],
};

const defaultLayout: LayoutConfig = {
  itemsPerRow: 5,
  stepX: 350,
  stepY: 350,
  paddingX: 400,
  paddingY: 200,
};

const App: React.FC = () => {
  const [rows, setRows] = useState<ProductRow[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [mapping, setMapping] = useState<FieldMapping>(defaultMapping);
  const [layout, setLayout] = useState<LayoutConfig>(defaultLayout);

  const [miroAccessToken, setMiroAccessToken] = useState("");
  const [boardId, setBoardId] = useState("");

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MiroBoardItemsResponseBody | null>(null);
  const [error, setError] = useState<string | null>(null);

  const previewRows = useMemo(() => rows.slice(0, 5), [rows]);

  const handleDataLoaded = (parsedRows: ProductRow[], cols: string[]) => {
    setRows(parsedRows);
    setColumns(cols);
    setResult(null);
    setError(null);
    // Reset mapping but keep old choices if columns are similar
    setMapping((prev) => {
      // try to auto-detect an "image URL" column if no previous mapping exists
      const autoImageField =
        prev.imageField && cols.includes(prev.imageField)
          ? prev.imageField
          : cols.find((c) => c.toLowerCase() === "image url");

      return {
        ...prev,
        titleField: cols.includes(prev.titleField) ? prev.titleField : "",
        subtitleFields: prev.subtitleFields.filter((f) => cols.includes(f)),
        descriptionFields: prev.descriptionFields.filter((f) => cols.includes(f)),
        imageField: autoImageField,
      };
    });
  };

  const handleCredentialsChange = (token: string, bId: string) => {
    setMiroAccessToken(token);
    setBoardId(bId);
  };

  const handlePushToMiro = async () => {
    setError(null);
    setResult(null);

    if (!rows.length) {
      setError("Please import an Excel file first.");
      return;
    }
    if (!mapping.titleField) {
      setError("Please choose a title field.");
      return;
    }
    if (!miroAccessToken || !boardId) {
      setError("Please provide Miro access token and board ID.");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post<MiroBoardItemsResponseBody>("/api/miro/board-items", {
        miroAccessToken,
        boardId,
        items: rows,
        mapping,
        layout,
      });
      setResult(response.data);
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Unknown error occurred while pushing to Miro.";
      setError(String(message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      <div className="max-w-6xl mx-auto px-6 py-8">
        <header className="mb-8 text-center">
          <div className="inline-block mb-4">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-3">
              ✨ PLM Excel to Miro Cards
            </h1>
          </div>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Import your PLM Excel export, map fields, and create a beautiful grid of Miro cards with ease.
          </p>
        </header>

        <main className="space-y-6">
          <ExcelUploader onDataLoaded={handleDataLoaded} />

          {rows.length > 0 && (
            <>
              <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200 hover:shadow-xl transition-shadow">
                <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                  📊 Preview
                </h2>
                <p className="text-slate-600 mb-4">
                  Loaded <strong className="text-blue-600">{rows.length}</strong> rows. Showing first {previewRows.length} rows:
                </p>
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr className="bg-gradient-to-r from-slate-100 to-slate-50">
                        {columns.map((col) => (
                          <th key={col} className="px-4 py-3 text-left font-semibold text-slate-700 border-b border-slate-200">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {previewRows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-blue-50/50 transition-colors border-b border-slate-100 last:border-0">
                          {columns.map((col) => (
                            <td key={col} className="px-4 py-2.5 text-slate-600">
                              {row[col] ?? ""}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <FieldMappingForm columns={columns} mapping={mapping} onChange={setMapping} />

              <MiroConfigForm
                miroAccessToken={miroAccessToken}
                boardId={boardId}
                layout={layout}
                onCredentialsChange={handleCredentialsChange}
                onLayoutChange={setLayout}
              />

              <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200 hover:shadow-xl transition-shadow">
                <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                  🚀 Push to Miro
                </h2>
                <button
                  onClick={handlePushToMiro}
                  disabled={loading}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-slate-400 disabled:to-slate-500 text-white font-semibold px-6 py-3 rounded-full shadow-md hover:shadow-lg transform hover:scale-105 disabled:transform-none transition-all duration-200 disabled:cursor-not-allowed"
                >
                  {loading ? "⏳ Pushing to Miro..." : "✨ Push to Miro"}
                </button>
                {error && (
                  <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-700 font-medium flex items-center gap-2">
                      <span>❌</span>
                      {error}
                    </p>
                  </div>
                )}
                {result && (
                  <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-green-800 mb-2">
                      ✅ Created <strong className="text-green-700">{result.createdCards}</strong> cards and{" "}
                      <strong className="text-green-700">{result.createdImages}</strong> images on board{" "}
                      <strong className="text-green-700">{boardId}</strong>.
                    </p>
                    {result.errors.length > 0 && (
                      <div className="mt-3">
                        <p className="text-amber-700 font-medium mb-2">⚠️ Some items failed:</p>
                        <ul className="list-disc list-inside space-y-1 text-amber-600">
                          {result.errors.map((e, i) => (
                            <li key={i}>{e}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;


