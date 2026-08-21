import React from 'react';
import { DollarSign, Users, CheckCircle2, TrendingDown, Clock, PieChart, AlertTriangle } from 'lucide-react';
import { PartyPlan } from '../types';

interface BudgetSummaryCardProps {
  plan: PartyPlan;
}

export const BudgetSummaryCard: React.FC<BudgetSummaryCardProps> = ({ plan }) => {
  const percentageSpent = plan.budget > 0 ? (plan.estimatedTotal / plan.budget) * 100 : 0;
  const isOverBudget = plan.estimatedTotal > plan.budget;

  // Compute category totals
  const categoryTotals: { [key: string]: number } = {};
  plan.shoppingList.forEach((item) => {
    categoryTotals[item.category] = (categoryTotals[item.category] || 0) + item.estimatedPrice;
  });

  return (
    <div className="space-y-4">
      {/* Header bar styled like Vibrant Palette */}
      <header className="flex flex-col lg:flex-row gap-4 items-stretch">
        <div className="flex-1 bg-white rounded-[32px] p-6 shadow-sm border-2 border-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">
              Active Plan
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
              {plan.title}
            </h2>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              {plan.inputs.eventType} • {plan.guestCount.total} Guests • {plan.inputs.durationHours} Hours
            </p>
          </div>
          <div className="text-left sm:text-right flex-shrink-0">
            <span className="inline-flex items-center gap-1 px-3.5 py-1.5 bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-wider rounded-full border border-emerald-200 shadow-2xs">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Budget Optimized</span>
            </span>
          </div>
        </div>

        {/* Dark contrast budget summary block */}
        <div className="w-full lg:w-80 bg-slate-900 rounded-[32px] p-6 text-white flex flex-col justify-between shadow-xl shadow-slate-900/10">
          <div>
            <div className="flex justify-between items-end mb-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Total Est.
              </span>
              <span className="text-2xl font-black text-emerald-400">
                ${plan.estimatedTotal.toFixed(2)}
              </span>
            </div>
            <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-700/50">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isOverBudget ? 'bg-rose-500' : 'bg-emerald-400'
                }`}
                style={{ width: `${Math.min(100, Math.max(2, percentageSpent))}%` }}
              />
            </div>
          </div>
          <div className="flex justify-between mt-3 text-[10px]">
            <span className="text-slate-400 font-medium">Limit: ${plan.budget.toFixed(2)}</span>
            <span className={`font-bold ${isOverBudget ? 'text-rose-400' : 'text-emerald-400'}`}>
              Remaining: ${plan.remainingBudget.toFixed(2)}
            </span>
          </div>
        </div>
      </header>

      {/* 4 Metric Sub-Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Total Budget */}
        <div className="bg-white rounded-[24px] p-5 shadow-sm border-2 border-white flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-black uppercase tracking-wider mb-1">
            <span>Hard Budget Cap</span>
            <DollarSign className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            ${plan.budget.toFixed(2)}
          </div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">
            Absolute max ceiling
          </div>
        </div>

        {/* 2. Estimated Total */}
        <div className="bg-amber-50/80 rounded-[24px] p-5 border-2 border-amber-100 flex flex-col justify-between">
          <div className="flex items-center justify-between text-amber-800 text-[10px] font-black uppercase tracking-wider mb-1">
            <span>Estimated Total</span>
            <TrendingDown className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-950">
            ${plan.estimatedTotal.toFixed(2)}
          </div>
          <div className="text-[10px] font-bold text-amber-700 mt-1">
            {percentageSpent.toFixed(1)}% of budget utilized
          </div>
        </div>

        {/* 3. Remaining Budget */}
        <div className="bg-emerald-50/80 rounded-[24px] p-5 border-2 border-emerald-100 flex flex-col justify-between">
          <div className="flex items-center justify-between text-emerald-800 text-[10px] font-black uppercase tracking-wider mb-1">
            <span>Remaining Reserve</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-950">
            ${plan.remainingBudget.toFixed(2)}
          </div>
          <div className="text-[10px] font-bold text-emerald-700 mt-1">
            Surplus unspent reserve
          </div>
        </div>

        {/* 4. Guest Count & Cost Per Person */}
        <div className="bg-white rounded-[24px] p-5 shadow-sm border-2 border-white flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-black uppercase tracking-wider mb-1">
            <span>Guests & Cost</span>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {plan.guestCount.total} <span className="text-xs font-bold text-slate-400">guests</span>
          </div>
          <div className="text-[10px] font-bold text-slate-600 mt-1 flex items-center justify-between">
            <span>{plan.guestCount.adults}A, {plan.guestCount.children}C</span>
            <span className="text-rose-600 font-black">${plan.costPerGuest.toFixed(2)}/ea</span>
          </div>
        </div>
      </div>
    </div>
  );
};
