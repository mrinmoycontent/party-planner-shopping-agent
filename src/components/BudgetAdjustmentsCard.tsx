import React from 'react';
import { ShieldAlert, ArrowDownRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { BudgetAdjustment } from '../types';

interface BudgetAdjustmentsCardProps {
  adjustments: BudgetAdjustment[];
  budget: number;
}

export const BudgetAdjustmentsCard: React.FC<BudgetAdjustmentsCardProps> = ({ adjustments, budget }) => {
  if (!adjustments || adjustments.length === 0) {
    return (
      <div className="bg-white rounded-[32px] p-6 shadow-sm border-2 border-white flex items-center space-x-4">
        <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-sm font-black text-slate-900 uppercase tracking-wide">Direct Budget Alignment</h4>
          <p className="text-xs text-slate-600 mt-0.5">
            Your generous budget of ${budget.toFixed(2)} comfortably supported all requested items and premium selections without requiring forced downgrades.
          </p>
        </div>
      </div>
    );
  }

  const totalSaved = adjustments.reduce((sum, adj) => sum + adj.estimatedSavings, 0);

  return (
    <div className="bg-white rounded-[32px] sm:rounded-[36px] p-6 shadow-sm border-2 border-white flex flex-col space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-1">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center font-black">
            <ArrowDownRight className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-lg font-black text-slate-900 tracking-tight">
                BUDGET ENFORCEMENT & ADJUSTMENTS
              </h3>
              <span className="text-[10px] font-black uppercase tracking-wider text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200">
                {adjustments.length} Applied
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Automated swaps executed to guarantee zero budget overrun under ${budget.toFixed(2)}
            </p>
          </div>
        </div>

        {totalSaved > 0 && (
          <div className="inline-flex items-center space-x-1 px-3.5 py-1.5 bg-rose-500 text-white rounded-2xl font-black text-xs uppercase tracking-wider shadow-sm shadow-rose-200">
            <span>~${totalSaved.toFixed(2)} Saved</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {adjustments.map((adj, idx) => (
          <div
            key={idx}
            className="p-4 bg-rose-50/70 border border-rose-100 rounded-2xl space-y-1.5 transition-all hover:bg-rose-50"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-black text-rose-950 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-rose-200 text-rose-700 font-black text-[10px] flex items-center justify-center flex-shrink-0">
                  ↓
                </span>
                {adj.title}
              </span>
              {adj.estimatedSavings > 0 && (
                <span className="text-[10px] font-black text-rose-600 bg-white border border-rose-200 px-2 py-0.5 rounded-lg flex-shrink-0">
                  -${adj.estimatedSavings.toFixed(2)}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              {adj.description}
            </p>
            {adj.category && (
              <div className="pt-1">
                <span className="text-[9px] font-black uppercase tracking-wider text-rose-700 bg-rose-100/80 px-2 py-0.5 rounded-md">
                  {adj.category}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
