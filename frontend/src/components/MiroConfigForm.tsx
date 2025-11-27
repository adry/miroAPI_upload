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
    <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-lg">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center shadow-md">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <div>
          <h2 className="text-3xl font-bold text-slate-900">3. Miro Configuration</h2>
          <p className="text-slate-600 text-sm mt-1">Connect to your Miro board and configure layout</p>
        </div>
      </div>

      <div className="space-y-6 mb-8">
        <div className="flex flex-col">
          <label className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            Miro Access Token
            <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded-md font-medium">Secure</span>
          </label>
          <input
            type="password"
            value={miroAccessToken}
            onChange={handleTokenChange}
            placeholder="Paste your personal access token"
            className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-slate-700 placeholder:text-slate-400 font-mono text-sm hover:border-slate-400"
          />
        </div>

        <div className="flex flex-col">
          <label className="text-sm font-semibold text-slate-700 mb-3">
            Miro Board ID
          </label>
          <input
            type="text"
            value={boardId}
            onChange={handleBoardIdChange}
            placeholder="e.g. uXjVM..."
            className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-slate-700 placeholder:text-slate-400 font-mono text-sm hover:border-slate-400"
          />
        </div>
      </div>

      <div className="border-t border-slate-200 pt-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-3zM14 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1h-4a1 1 0 01-1-1v-3z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-slate-900">Layout Configuration</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <div className="flex flex-col">
            <label className="text-sm font-semibold text-slate-700 mb-3">
              Items per row
            </label>
            <input
              type="number"
              min={1}
              value={layout.itemsPerRow}
              onChange={handleLayoutFieldChange("itemsPerRow")}
              className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-slate-700 hover:border-slate-400"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-sm font-semibold text-slate-700 mb-3">
              Horizontal spacing (px)
            </label>
            <input
              type="number"
              value={layout.stepX}
              onChange={handleLayoutFieldChange("stepX")}
              className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-slate-700 hover:border-slate-400"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-sm font-semibold text-slate-700 mb-3">
              Vertical spacing (px)
            </label>
            <input
              type="number"
              value={layout.stepY}
              onChange={handleLayoutFieldChange("stepY")}
              className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-slate-700 hover:border-slate-400"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-sm font-semibold text-slate-700 mb-3">
              Padding X from existing content (px)
            </label>
            <input
              type="number"
              value={layout.paddingX}
              onChange={handleLayoutFieldChange("paddingX")}
              className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-slate-700 hover:border-slate-400"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-sm font-semibold text-slate-700 mb-3">
              Padding Y from top (px)
            </label>
            <input
              type="number"
              value={layout.paddingY}
              onChange={handleLayoutFieldChange("paddingY")}
              className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-slate-700 hover:border-slate-400"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MiroConfigForm;


