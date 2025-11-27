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

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200 hover:shadow-xl transition-shadow">
      <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
        🎯 2. Field Selection
      </h2>
      <div className="space-y-5">
        <div className="flex flex-col">
          <label className="text-sm font-semibold text-slate-700 mb-2">
            Title field <span className="text-red-500">*</span>
          </label>
          <select
            value={mapping.titleField}
            onChange={handleTitleChange}
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-700 bg-white"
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
          <label className="text-sm font-semibold text-slate-700 mb-2">
            Subtitle fields (multi-select)
          </label>
          <select
            multiple
            value={mapping.subtitleFields}
            onChange={handleMultiSelectChange("subtitleFields")}
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-700 bg-white min-h-[100px]"
          >
            {columns.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>
          <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
            <span>💡</span>
            Will be joined into a single line, e.g. Category – Season – Color.
          </p>
        </div>

        <div className="flex flex-col">
          <label className="text-sm font-semibold text-slate-700 mb-2">
            Description fields (multi-select)
          </label>
          <select
            multiple
            value={mapping.descriptionFields}
            onChange={handleMultiSelectChange("descriptionFields")}
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-700 bg-white min-h-[100px]"
          >
            {columns.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>
          <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
            <span>💡</span>
            Each field becomes its own line in the card description.
          </p>
        </div>

        <div className="flex flex-col">
          <label className="text-sm font-semibold text-slate-700 mb-2">
            Image field <span className="text-slate-400 text-xs">(optional)</span>
          </label>
          <select
            value={mapping.imageField ?? ""}
            onChange={handleImageFieldChange}
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-700 bg-white"
          >
            <option value="">None</option>
            {columns.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>
          <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
            <span>💡</span>
            If your file has a column called <strong>image URL</strong>, it will be auto-selected and
            used directly as the image URL.
          </p>
        </div>

        <div className="flex flex-col">
          <label className="text-sm font-semibold text-slate-700 mb-2">
            Image URL template <span className="text-slate-400 text-xs">(optional)</span>
          </label>
          <input
            type="text"
            placeholder="https://mycdn.com/products/{{Image filename}}"
            value={mapping.imageUrlTemplate ?? ""}
            onChange={handleTemplateChange}
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-700 placeholder:text-slate-400"
          />
          <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
            <span>💡</span>
            Use placeholders like &#123;&#123;COLUMN_NAME&#125;&#125; which will be replaced with cell
            values. If empty, the image cell is assumed to contain a full URL.
          </p>
        </div>

        <div className="flex flex-col">
          <label className="text-sm font-semibold text-slate-700 mb-2">
            Group by <span className="text-slate-400 text-xs">(optional)</span>
          </label>
          <select
            value={mapping.groupByField ?? ""}
            onChange={handleGroupByChange}
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-700 bg-white"
          >
            <option value="">No grouping</option>
            {columns.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>
          <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
            <span>💡</span>
            Group products by a hierarchy level such as Category, Division, etc. Groups are laid out
            one below another on the board.
          </p>
        </div>
      </div>
    </div>
  );
};

export default FieldMappingForm;


