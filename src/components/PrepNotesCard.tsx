import React from 'react';
import { Calendar, Snowflake, UtensilsCrossed, Lightbulb, Clock, Check } from 'lucide-react';
import { PartyPlan } from '../types';

interface PrepNotesCardProps {
  plan: PartyPlan;
}

export const PrepNotesCard: React.FC<PrepNotesCardProps> = ({ plan }) => {
  const { prepNotes, guestCount, inputs } = plan;
  if (!prepNotes) return null;

  return (
    <div className="bg-white rounded-[32px] sm:rounded-[36px] p-6 shadow-sm border-2 border-white flex flex-col space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-1">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight">
              EVENT PREPARATION & CHECKLIST
            </h3>
            <p className="text-xs text-slate-400 font-medium">
              Host timeline, logistics, ice calculations, and supply counts
            </p>
          </div>
        </div>
      </div>

      {/* Logistics Fast Facts: Ice & Tableware */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        {/* Ice Requirement */}
        <div className="bg-cyan-50/70 border border-cyan-100 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-cyan-800 text-[10px] font-black uppercase tracking-wider mb-1">
            <span>Ice Needed</span>
            <Snowflake className="w-4 h-4 text-cyan-600" />
          </div>
          <div className="text-2xl font-black text-cyan-950">
            ~{prepNotes.iceRequirementLbs} <span className="text-xs font-bold text-cyan-700">lbs</span>
          </div>
          <div className="text-[10px] font-bold text-cyan-700 mt-1">
            ~{Math.ceil(prepNotes.iceRequirementLbs / 10)} x 10lb bags
          </div>
        </div>

        {/* Plates */}
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-black uppercase tracking-wider mb-1">
            <span>Plates Count</span>
            <UtensilsCrossed className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {prepNotes.tablewareCount?.plates || Math.ceil(guestCount.total * 1.8)}
          </div>
          <div className="text-[10px] font-bold text-slate-400 mt-1">
            1.8x guests for food & cake
          </div>
        </div>

        {/* Cups */}
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-black uppercase tracking-wider mb-1">
            <span>Cups Count</span>
            <span className="text-xs">🥤</span>
          </div>
          <div className="text-2xl font-black text-slate-900">
            {prepNotes.tablewareCount?.cups || Math.ceil(guestCount.total * 2.2)}
          </div>
          <div className="text-[10px] font-bold text-slate-400 mt-1">
            2.2x over {inputs.durationHours}h
          </div>
        </div>

        {/* Napkins & Cutlery */}
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-black uppercase tracking-wider mb-1">
            <span>Napkins & Sets</span>
            <span className="text-xs">🍴</span>
          </div>
          <div className="text-2xl font-black text-slate-900">
            {prepNotes.tablewareCount?.napkins || Math.ceil(guestCount.total * 3)}
          </div>
          <div className="text-[10px] font-bold text-slate-400 mt-1">
            +{prepNotes.tablewareCount?.cutlerySets || Math.ceil(guestCount.total * 1.5)} cutlery sets
          </div>
        </div>
      </div>

      {/* Timeline Steps */}
      <div className="space-y-3">
        <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-rose-500" />
          <span>Host Countdown Timeline</span>
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {prepNotes.timeline.map((step, idx) => (
            <div
              key={idx}
              className="bg-slate-50/80 border border-slate-100 rounded-2xl p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-900 bg-white px-3 py-1 rounded-xl border border-slate-200 shadow-2xs">
                  {step.timeframe}
                </span>
                <span className="text-xs font-black text-rose-500">
                  {step.title}
                </span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-700 font-medium">
                {step.tasks.map((task, tIdx) => (
                  <li key={tIdx} className="flex items-start space-x-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>{task}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Pro Host Tips */}
      {prepNotes.generalTips && prepNotes.generalTips.length > 0 && (
        <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 space-y-2">
          <h5 className="text-[10px] font-black text-amber-950 uppercase tracking-widest flex items-center gap-1.5">
            <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
            <span>Pro Host & Service Tips</span>
          </h5>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-amber-900 font-medium">
            {prepNotes.generalTips.map((tip, idx) => (
              <li key={idx} className="flex items-start space-x-2">
                <span className="text-amber-600 font-bold">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
