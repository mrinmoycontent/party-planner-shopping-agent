import React from 'react';
import { ShoppingBag, Sparkles, ShieldCheck } from 'lucide-react';
import { PartyPlanInputs } from '../types';

interface NavbarProps {
  onSelectPreset: (preset: PartyPlanInputs) => void;
}

export const PRESETS: { label: string; description: string; data: PartyPlanInputs }[] = [
  {
    label: 'Budget Wedding ($320 / 104 Guests)',
    description: 'The ultimate hard-budget test case (100 Adults, 4 Children, 4 Hours, $320)',
    data: {
      eventType: 'Wedding Reception',
      adults: 100,
      children: 4,
      durationHours: 4,
      budget: 320,
      foodPreferences: 'Hearty Cake & Punch Reception / Dessert Buffet & Savory Finger Bites',
      drinkPreferences: 'Sparkling Citrus Punch, Iced Tea & Infused Waters (Non-Alcoholic)',
      theme: 'Rustic Romance & Classic Elegance',
      dietaryRestrictions: ['Vegetarian-Friendly Options'],
    },
  },
  {
    label: 'Backyard BBQ Cookout ($220 / 22 Guests)',
    description: '20 Adults, 6 Children, 4 Hours, $220 budget',
    data: {
      eventType: 'Backyard BBQ / Cookout',
      adults: 20,
      children: 6,
      durationHours: 4,
      budget: 220,
      foodPreferences: 'Grilled Burgers, Sausages, Buns, Potato Salad, Coleslaw & Watermelon',
      drinkPreferences: 'Craft Sodas, Iced Tea, Lemonade & Ice Cold Beer Mixers',
      theme: 'Casual Summer Backyard BBQ',
      dietaryRestrictions: [],
    },
  },
  {
    label: 'Kids Superhero Birthday ($140 / 18 Guests)',
    description: '6 Adults, 12 Children, 3 Hours, $140 budget',
    data: {
      eventType: 'Kids Birthday Party',
      adults: 6,
      children: 12,
      durationHours: 3,
      budget: 140,
      foodPreferences: 'Pizza Slices, Fruit Skewers, Popcorn Cups, Superhero Cupcakes',
      drinkPreferences: 'Fruit Juice Boxes, Berry Punch & Water Dispenser',
      theme: 'Superhero Action & Vibrant Colors',
      dietaryRestrictions: ['Nut-Free'],
    },
  },
  {
    label: 'Dinner Party Soiree ($180 / 10 Guests)',
    description: '10 Adults, 4 Hours, $180 budget',
    data: {
      eventType: 'Dinner Party',
      adults: 10,
      children: 0,
      durationHours: 4,
      budget: 180,
      foodPreferences: 'Charcuterie Board, Artisanal Pasta al Forno, Tossed Salad & Tiramisu Cups',
      drinkPreferences: 'Red & White Wine Pairings, Sparkling Water with Citrus',
      theme: 'Cozy Candlelit Modern Bistro',
      dietaryRestrictions: [],
    },
  },
];

export const Navbar: React.FC<NavbarProps> = ({ onSelectPreset }) => {
  return (
    <header className="bg-white/90 border-b-2 border-rose-100 text-slate-800 sticky top-0 z-40 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500 flex items-center justify-center shadow-lg shadow-rose-200">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-black tracking-tight text-slate-900 flex items-center gap-1.5">
                  PARTY PLANNER
                </h1>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-100 text-rose-600 border border-rose-200">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Vibrant AI
                </span>
                <span className="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-700 border border-emerald-200">
                  <ShieldCheck className="w-3 h-3 mr-1" />
                  Hard Budget Cap
                </span>
              </div>
              <p className="text-xs text-rose-400 font-bold uppercase tracking-wider mt-0.5">
                AI Shopping Agent • Zero-Overrun Guarantee
              </p>
            </div>
          </div>

          {/* Quick Presets Dropdown / Buttons */}
          <div className="flex items-center space-x-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            <span className="text-[11px] font-black uppercase tracking-wider text-rose-400 flex items-center whitespace-nowrap">
              Presets:
            </span>
            <div className="flex items-center space-x-1.5">
              {PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  id={`btn-preset-${idx}`}
                  onClick={() => onSelectPreset(p.data)}
                  className="px-3 py-1.5 text-xs font-bold rounded-2xl bg-slate-50 hover:bg-rose-50 text-slate-700 hover:text-rose-600 border-2 border-slate-100 hover:border-rose-200 transition-all whitespace-nowrap cursor-pointer shadow-xs active:scale-95"
                  title={p.description}
                >
                  {p.label.split('(')[0].trim()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
