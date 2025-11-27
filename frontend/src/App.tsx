import React, { useMemo, useState } from "react";
import axios from "axios";
import ExcelUploader from "./components/ExcelUploader";
import ApiDataFetcher from "./components/ApiDataFetcher";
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
  const [progress, setProgress] = useState<{ percent: number; message: string } | null>(null);
  const [dataSource, setDataSource] = useState<"excel" | "api">("excel");

  const previewRows = useMemo(() => rows.slice(0, 5), [rows]);

  const handleDataLoaded = (parsedRows: ProductRow[], cols: string[]) => {
    setRows(parsedRows);
    setColumns(cols);
    setResult(null);
    setError(null);
    // Reset mapping but keep old choices if columns are similar,
    // and preselect sensible defaults when available.
    setMapping((prev) => {
      // try to auto-detect an "image URL" column if no previous mapping exists
      const autoImageField =
        prev.imageField && cols.includes(prev.imageField)
          ? prev.imageField
          : cols.find((c) => c.toLowerCase() === "image url");

      const findIfPresent = (name: string) =>
        cols.find((c) => c.toLowerCase() === name.toLowerCase());

      const defaultTitle = findIfPresent("Product Name");

      const defaultSubtitleCandidates = ["Article Number", "Color"];
      const defaultSubtitleFields = defaultSubtitleCandidates
        .map((n) => findIfPresent(n))
        .filter((v): v is string => Boolean(v));

      const defaultDescriptionCandidates = [
        "Principal Material - Type",
        "Size Range",
        "Retail Price",
        "Retail Price Currency",
      ];
      const defaultDescriptionFields = defaultDescriptionCandidates
        .map((n) => findIfPresent(n))
        .filter((v): v is string => Boolean(v));

      const defaultPrimaryGroup = findIfPresent("Division");
      const defaultSecondaryGroup = findIfPresent("Product Type");

      return {
        ...prev,
        titleField: cols.includes(prev.titleField)
          ? prev.titleField
          : defaultTitle && cols.includes(defaultTitle)
          ? defaultTitle
          : "",
        subtitleFields:
          prev.subtitleFields.length > 0
            ? prev.subtitleFields.filter((f) => cols.includes(f))
            : defaultSubtitleFields,
        descriptionFields:
          prev.descriptionFields.length > 0
            ? prev.descriptionFields.filter((f) => cols.includes(f))
            : defaultDescriptionFields,
        imageField: autoImageField,
        groupByField:
          prev.groupByField && cols.includes(prev.groupByField)
            ? prev.groupByField
            : defaultPrimaryGroup,
        secondaryGroupByField:
          prev.secondaryGroupByField && cols.includes(prev.secondaryGroupByField)
            ? prev.secondaryGroupByField
            : defaultSecondaryGroup,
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
    setProgress(null);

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

    setProgress({ percent: 10, message: "Validating configuration and preparing items..." });
    setLoading(true);
    try {
      setProgress({ percent: 40, message: "Sending product cards to backend and Miro API..." });
      const response = await axios.post<MiroBoardItemsResponseBody>("/api/miro/board-items", {
        miroAccessToken,
        boardId,
        items: rows,
        mapping,
        layout,
      });
      setResult(response.data);
      setProgress({
        percent: 100,
        message: "Finished creating product frames and images on Miro.",
      });
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Unknown error occurred while pushing to Miro.";
      setError(String(message));
      setProgress({
        percent: 100,
        message: "An error occurred while creating product frames. Please review the message above.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <header className="mb-12 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-6 transform hover:scale-110 transition-transform duration-300">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center shadow-lg">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-slate-900">
            Resourced to Miro
          </h1>
          <p className="text-xl md:text-2xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Transform your product data into beautiful Miro boards with intelligent field mapping
          </p>
        </header>

        <main className="space-y-8">
          {/* Data Source Tabs */}
          <div className="bg-white rounded-2xl p-2 border border-slate-200 shadow-lg">
            <div className="flex gap-2">
              <button
                onClick={() => setDataSource("excel")}
                className={`flex-1 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                  dataSource === "excel"
                    ? "bg-purple-600 text-white shadow-md"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Upload Excel File
                </div>
              </button>
              <button
                onClick={() => setDataSource("api")}
                className={`flex-1 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                  dataSource === "api"
                    ? "bg-blue-600 text-white shadow-md"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Fetch from API
                </div>
              </button>
            </div>
          </div>

          {/* Data Source Components */}
          {dataSource === "excel" ? (
            <ExcelUploader onDataLoaded={handleDataLoaded} />
          ) : (
            <ApiDataFetcher onDataLoaded={handleDataLoaded} />
          )}

          {rows.length > 0 && (
            <>
              <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-lg">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center shadow-md">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <h2 className="text-3xl font-bold text-slate-900">Data Preview</h2>
                </div>
                <p className="text-slate-600 mb-6 text-lg">
                  Successfully loaded <span className="font-bold text-purple-600">{rows.length}</span> rows. Showing preview of first <span className="font-bold text-purple-600">{previewRows.length}</span> rows:
                </p>
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        {columns.map((col) => (
                          <th key={col} className="px-6 py-4 text-left font-semibold text-slate-700 uppercase text-xs tracking-wider">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {previewRows.map((row, idx) => (
                        <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50 transition-colors duration-150 last:border-0">
                          {columns.map((col) => (
                            <td key={col} className="px-6 py-4 text-slate-700">
                              {row[col] ?? <span className="text-slate-400 italic">—</span>}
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

              <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-lg">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center shadow-md">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h2 className="text-3xl font-bold text-slate-900">Push to Miro</h2>
                </div>
                <button
                  onClick={handlePushToMiro}
                  disabled={loading}
                  className="px-8 py-4 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-400 font-semibold text-white text-lg rounded-xl shadow-md hover:shadow-lg transform hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed transition-all duration-300 flex items-center gap-3"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Pushing to Miro...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      Push to Miro
                    </>
                  )}
                </button>
                {progress && (
                  <div className="mt-6 space-y-2">
                    <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all duration-300"
                        style={{ width: `${Math.min(Math.max(progress.percent, 5), 100)}%` }}
                      />
                    </div>
                    <p className="text-sm text-slate-600 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
                      {progress.message}
                    </p>
                  </div>
                )}
                {error && (
                  <div className="mt-6 p-5 bg-red-50 border border-red-200 rounded-xl">
                    <p className="text-red-700 font-medium flex items-center gap-3">
                      <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {error}
                    </p>
                  </div>
                )}
                {result && (
                  <div className="mt-6 p-5 bg-green-50 border border-green-200 rounded-xl">
                    <p className="text-green-800 mb-3 flex items-center gap-3">
                      <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Successfully created <span className="font-bold text-green-900">{result.createdCards}</span> product frames and{" "}
                      <span className="font-bold text-green-900">{result.createdImages}</span> images on board{" "}
                      <span className="font-bold text-green-900">{boardId}</span>.
                    </p>
                    {result.errors.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-yellow-200">
                        <p className="text-yellow-800 font-medium mb-2 flex items-center gap-2">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                          Some items failed:
                        </p>
                        <ul className="list-disc list-inside space-y-1 text-yellow-700 ml-4">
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


