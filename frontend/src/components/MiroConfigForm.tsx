import React from "react";
import { LayoutConfig } from "../types";

interface MiroConfigFormProps {
  miroAccessToken: string;
  boardId: string;
  layout: LayoutConfig;
  onCredentialsChange: (token: string, boardId: string) => void;
  onLayoutChange: (layout: LayoutConfig) => void;
}

const MiroConfigForm: React.FC<MiroConfigFormProps> = ({
  miroAccessToken,
  boardId,
  layout,
  onCredentialsChange,
  onLayoutChange,
}) => {
  const handleTokenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onCredentialsChange(e.target.value, boardId);
  };

  const handleBoardIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onCredentialsChange(miroAccessToken, e.target.value);
  };

  const handleLayoutFieldChange =
    (key: keyof LayoutConfig) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = Number(e.target.value) || 0;
      onLayoutChange({ ...layout, [key]: value });
    };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200 hover:shadow-xl transition-shadow">
      <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
        ⚙️ 3. Miro Credentials & Layout
      </h2>

      <div className="space-y-5 mb-6">
        <div className="flex flex-col">
          <label className="text-sm font-semibold text-slate-700 mb-2">
            Miro Access Token
          </label>
          <input
            type="password"
            value={miroAccessToken}
            onChange={handleTokenChange}
            placeholder="Paste your personal access token"
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-700 placeholder:text-slate-400 font-mono text-sm"
          />
        </div>

        <div className="flex flex-col">
          <label className="text-sm font-semibold text-slate-700 mb-2">
            Miro Board ID
          </label>
          <input
            type="text"
            value={boardId}
            onChange={handleBoardIdChange}
            placeholder="e.g. uXjVM..."
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-700 placeholder:text-slate-400 font-mono text-sm"
          />
        </div>
      </div>

      <div className="border-t border-slate-200 pt-5">
        <h3 className="text-lg font-semibold text-slate-700 mb-4">Layout Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="flex flex-col">
            <label className="text-sm font-semibold text-slate-700 mb-2">
              Items per row
            </label>
            <input
              type="number"
              min={1}
              value={layout.itemsPerRow}
              onChange={handleLayoutFieldChange("itemsPerRow")}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-700"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-sm font-semibold text-slate-700 mb-2">
              Horizontal spacing (px)
            </label>
            <input
              type="number"
              value={layout.stepX}
              onChange={handleLayoutFieldChange("stepX")}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-700"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-sm font-semibold text-slate-700 mb-2">
              Vertical spacing (px)
            </label>
            <input
              type="number"
              value={layout.stepY}
              onChange={handleLayoutFieldChange("stepY")}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-700"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-sm font-semibold text-slate-700 mb-2">
              Padding X from existing content (px)
            </label>
            <input
              type="number"
              value={layout.paddingX}
              onChange={handleLayoutFieldChange("paddingX")}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-700"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-sm font-semibold text-slate-700 mb-2">
              Padding Y from top (px)
            </label>
            <input
              type="number"
              value={layout.paddingY}
              onChange={handleLayoutFieldChange("paddingY")}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-700"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MiroConfigForm;


