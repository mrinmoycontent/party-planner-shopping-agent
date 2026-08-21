import React from 'react';
import { GlassWater, Wine, Sparkles, CheckCircle2, ListOrdered, Award } from 'lucide-react';
import { SignatureDrink } from '../types';

interface SignatureDrinkCardProps {
  drink: SignatureDrink;
}

export const SignatureDrinkCard: React.FC<SignatureDrinkCardProps> = ({ drink }) => {
  if (!drink) return null;

  return (
    <div className="bg-amber-400 rounded-[32px] sm:rounded-[36px] p-6 text-amber-950 flex flex-col justify-between relative overflow-hidden shadow-xl shadow-amber-300/20">
      {/* Background Decorative Blur Orbs */}
      <div className="absolute -right-8 -bottom-8 w-36 h-36 bg-amber-300 rounded-full blur-2xl opacity-60 pointer-events-none" />
      <div className="absolute -left-8 -top-8 w-28 h-28 bg-yellow-200 rounded-full blur-xl opacity-40 pointer-events-none" />

      <div className="relative z-10 space-y-5">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-white/40 flex items-center justify-center text-amber-950 font-bold">
              {drink.isAlcoholic ? <Wine className="w-4 h-4" /> : <GlassWater className="w-4 h-4" />}
            </div>
            <span className="text-[10px] font-black tracking-widest uppercase text-amber-900">
              Host Signature Drink
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-black uppercase tracking-wider bg-white/40 px-3 py-1 rounded-full text-amber-950 border border-white/40">
              {drink.isAlcoholic ? 'Cocktail' : 'Mocktail / Punch'}
            </span>
            <span className="text-[10px] font-black uppercase tracking-wider bg-amber-500/40 px-3 py-1 rounded-full text-amber-950">
              ~{drink.servings} Servings
            </span>
          </div>
        </div>

        {/* Title and Description */}
        <div>
          <h3 className="text-2xl font-black text-amber-950 leading-tight tracking-tight">
            {drink.name}
          </h3>
          <p className="text-xs font-semibold text-amber-900/90 mt-1 leading-relaxed">
            {drink.description}
          </p>
        </div>

        {/* Recipe Glass Box */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Ingredients list */}
          <div className="bg-white/35 backdrop-blur-md rounded-3xl p-4 border border-white/40 space-y-2.5 shadow-xs">
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-900 block flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-amber-800" />
              Batch Ingredients
            </span>
            <div className="space-y-1.5 text-xs font-bold text-amber-950">
              {drink.ingredients.map((ing, idx) => (
                <div key={idx} className="flex items-center justify-between border-b border-amber-900/10 pb-1">
                  <span>{ing.item}</span>
                  <span className="text-amber-900 font-extrabold bg-white/50 px-2 py-0.5 rounded-md">{ing.amount}</span>
                </div>
              ))}
            </div>
            {drink.glasswareAndGarnish && (
              <div className="pt-2 text-[11px] font-semibold text-amber-900/90 border-t border-amber-900/10">
                <span className="font-extrabold">Serving: </span>
                {drink.glasswareAndGarnish}
              </div>
            )}
          </div>

          {/* Mixing Instructions */}
          <div className="bg-white/35 backdrop-blur-md rounded-3xl p-4 border border-white/40 space-y-2.5 shadow-xs">
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-900 block flex items-center gap-1">
              <ListOrdered className="w-3.5 h-3.5 text-amber-800" />
              Batch Mixing Steps
            </span>
            <div className="space-y-2">
              {drink.instructions.map((step, idx) => (
                <div key={idx} className="flex items-start space-x-2 text-xs font-semibold text-amber-950">
                  <span className="w-4 h-4 rounded-full bg-amber-500/50 text-amber-950 text-[10px] font-black flex items-center justify-center flex-shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-snug">{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-4 pt-3 border-t border-amber-900/10 flex items-center justify-between text-[11px] font-bold text-amber-900">
        <span>💡 Pre-batch into dispensers 1-2 hours prior to guest arrival</span>
        <span>Dispenser Ready</span>
      </div>
    </div>
  );
};
