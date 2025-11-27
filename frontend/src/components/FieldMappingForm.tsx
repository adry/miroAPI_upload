import React from "react";
import { FieldMapping } from "../types";

interface FieldMappingFormProps {
  columns: string[];
  mapping: FieldMapping;
  onChange: (mapping: FieldMapping) => void;
}

const FieldMappingForm: React.FC<FieldMappingFormProps> = ({ columns, mapping, onChange }) => {
  const handleTitleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange({ ...mapping, titleField: e.target.value });
  };

  const handleMultiSelectChange =
    (key: "subtitleFields" | "descriptionFields") =>
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const selected = Array.from(e.target.selectedOptions).map((opt) => opt.value);
      onChange({ ...mapping, [key]: selected });
    };

  const handleImageFieldChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    onChange({ ...mapping, imageField: value || undefined });
  };

  const handleTemplateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    onChange({ ...mapping, imageUrlTemplate: value || undefined });
  };

  const handleGroupByChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    onChange({ ...mapping, groupByField: value || undefined });
  };

  const handleSecondaryGroupByChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    onChange({ ...mapping, secondaryGroupByField: value || undefined });
  };

  const handleTertiaryGroupByChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    onChange({ ...mapping, tertiaryGroupByField: value || undefined });
  };

  return (
    <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-lg">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center shadow-md">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
          </svg>
        </div>
        <div>
          <h2 className="text-3xl font-bold text-slate-900">2. Field Mapping</h2>
          <p className="text-slate-600 text-sm mt-1">Map your columns to card fields</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex flex-col">
          <label className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            Title field
            <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-md font-medium">Required</span>
          </label>
          <select
            value={mapping.titleField}
            onChange={handleTitleChange}
            className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-slate-700 hover:border-slate-400"
          >
            <option value="">Select title column</option>
            {columns.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col">
          <label className="text-sm font-semibold text-slate-700 mb-3">
            Subtitle fields <span className="text-slate-500 font-normal">(multi-select)</span>
          </label>
          <select
            multiple
            value={mapping.subtitleFields}
            onChange={handleMultiSelectChange("subtitleFields")}
            className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-slate-700 hover:border-slate-400 min-h-[120px]"
          >
            {columns.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>
          <p className="text-xs text-slate-600 mt-3 flex items-start gap-2 bg-blue-50 p-3 rounded-lg border border-blue-100">
            <svg className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Will be joined into a single line, e.g. Category – Season – Color.</span>
          </p>
        </div>

        <div className="flex flex-col">
          <label className="text-sm font-semibold text-slate-700 mb-3">
            Description fields <span className="text-slate-500 font-normal">(multi-select)</span>
          </label>
          <select
            multiple
            value={mapping.descriptionFields}
            onChange={handleMultiSelectChange("descriptionFields")}
            className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-slate-700 hover:border-slate-400 min-h-[120px]"
          >
            {columns.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>
          <p className="text-xs text-slate-600 mt-3 flex items-start gap-2 bg-blue-50 p-3 rounded-lg border border-blue-100">
            <svg className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Each field becomes its own line in the card description.</span>
          </p>
        </div>

        <div className="flex flex-col">
          <label className="text-sm font-semibold text-slate-700 mb-3">
            Image field <span className="text-slate-500 font-normal text-xs">(optional)</span>
          </label>
          <select
            value={mapping.imageField ?? ""}
            onChange={handleImageFieldChange}
            className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-slate-700 hover:border-slate-400"
          >
            <option value="">None</option>
            {columns.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>
          <p className="text-xs text-slate-600 mt-3 flex items-start gap-2 bg-blue-50 p-3 rounded-lg border border-blue-100">
            <svg className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>If your file has a column called <strong className="text-blue-700">image URL</strong>, it will be auto-selected and used directly as the image URL.</span>
          </p>
        </div>

        <div className="flex flex-col">
          <label className="text-sm font-semibold text-slate-700 mb-3">
            Image URL template <span className="text-slate-500 font-normal text-xs">(optional)</span>
          </label>
          <input
            type="text"
            placeholder="https://mycdn.com/products/{{Image filename}}"
            value={mapping.imageUrlTemplate ?? ""}
            onChange={handleTemplateChange}
            className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-slate-700 placeholder:text-slate-400 hover:border-slate-400"
          />
          <p className="text-xs text-slate-600 mt-3 flex items-start gap-2 bg-blue-50 p-3 rounded-lg border border-blue-100">
            <svg className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Use placeholders like &#123;&#123;COLUMN_NAME&#125;&#125; which will be replaced with cell values. If empty, the image cell is assumed to contain a full URL.</span>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex flex-col">
            <label className="text-sm font-semibold text-slate-700 mb-3">
              Primary group by <span className="text-slate-500 font-normal text-xs">(optional)</span>
            </label>
            <select
              value={mapping.groupByField ?? ""}
              onChange={handleGroupByChange}
              className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-slate-700 hover:border-slate-400"
            >
              <option value="">No grouping</option>
              {columns.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-semibold text-slate-700 mb-3">
              Secondary group by <span className="text-slate-500 font-normal text-xs">(optional)</span>
            </label>
            <select
              value={mapping.secondaryGroupByField ?? ""}
              onChange={handleSecondaryGroupByChange}
              className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-slate-700 hover:border-slate-400"
            >
              <option value="">None</option>
              {columns.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-semibold text-slate-700 mb-3">
              Tertiary group by <span className="text-slate-500 font-normal text-xs">(optional)</span>
            </label>
            <select
              value={mapping.tertiaryGroupByField ?? ""}
              onChange={handleTertiaryGroupByChange}
              className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-slate-700 hover:border-slate-400"
            >
              <option value="">None</option>
              {columns.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className="text-xs text-slate-600 mt-3 flex items-start gap-2 bg-blue-50 p-3 rounded-lg border border-blue-100">
          <svg className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>
            Use multiple grouping levels to cluster products hierarchically. For example: Division → Product Type → Season.
          </span>
        </p>
      </div>
    </div>
  );
};

export default FieldMappingForm;


