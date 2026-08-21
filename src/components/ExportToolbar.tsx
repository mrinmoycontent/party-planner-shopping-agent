import React, { useState } from 'react';
import { Printer, FileSpreadsheet, FileText, Copy, Check, Share2, RotateCcw } from 'lucide-react';
import { PartyPlan } from '../types';
import { downloadPlanAsCSV, downloadPlanAsPDF, copyPlanToClipboard } from '../utils/export';

interface ExportToolbarProps {
  plan: PartyPlan;
  onStartOver?: () => void;
}

export const ExportToolbar: React.FC<ExportToolbarProps> = ({ plan, onStartOver }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const success = await copyPlanToClipboard(plan);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white rounded-[28px] p-4 shadow-sm border-2 border-white flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center space-x-2.5 text-slate-900">
        <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
          <Share2 className="w-4 h-4" />
        </div>
        <div>
          <span className="text-xs font-black uppercase tracking-wider block text-slate-900">
            Export & Save Plan
          </span>
          <span className="text-[10px] font-medium text-slate-400">
            Share or take your shopping list offline
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
        {/* Copy Shopping List */}
        <button
          type="button"
          id="btn-copy-plan"
          onClick={handleCopy}
          className="flex-1 sm:flex-none px-4 py-2.5 text-xs font-bold text-slate-700 hover:text-slate-950 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl transition-all flex items-center justify-center space-x-1.5 cursor-pointer active:scale-95"
          title="Copy formatted plan to clipboard"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-emerald-700 font-bold">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-slate-400" />
              <span>Copy List</span>
            </>
          )}
        </button>

        {/* Download CSV */}
        <button
          type="button"
          id="btn-download-csv"
          onClick={() => downloadPlanAsCSV(plan)}
          className="flex-1 sm:flex-none px-4 py-2.5 text-xs font-bold text-slate-700 hover:text-slate-950 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl transition-all flex items-center justify-center space-x-1.5 cursor-pointer active:scale-95"
          title="Download spreadsheet CSV"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
          <span>CSV</span>
        </button>

        {/* Download PDF */}
        <button
          type="button"
          id="btn-download-pdf"
          onClick={() => downloadPlanAsPDF(plan)}
          className="flex-1 sm:flex-none px-4 py-2.5 text-xs font-bold text-slate-700 hover:text-slate-950 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl transition-all flex items-center justify-center space-x-1.5 cursor-pointer active:scale-95"
          title="Download printable PDF document"
        >
          <FileText className="w-3.5 h-3.5 text-rose-500" />
          <span>PDF</span>
        </button>

        {/* Print List */}
        <button
          type="button"
          id="btn-print-plan"
          onClick={handlePrint}
          className="flex-1 sm:flex-none px-4 py-2.5 text-xs font-black uppercase tracking-wider text-white bg-slate-900 hover:bg-slate-800 rounded-2xl transition-all flex items-center justify-center space-x-1.5 shadow-sm cursor-pointer active:scale-95"
          title="Print shopping list"
        >
          <Printer className="w-3.5 h-3.5 text-slate-300" />
          <span>Print</span>
        </button>

        {/* Start Over Button in Toolbar */}
        {onStartOver && (
          <button
            type="button"
            onClick={onStartOver}
            className="flex-1 sm:flex-none px-3.5 py-2.5 text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-2xl transition-all flex items-center justify-center space-x-1 cursor-pointer active:scale-95"
            title="Reset form and start over"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Start Over</span>
          </button>
        )}
      </div>
    </div>
  );
};
