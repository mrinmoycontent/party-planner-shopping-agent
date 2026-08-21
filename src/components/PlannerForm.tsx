import React, { useState } from 'react';
import {
  Users,
  DollarSign,
  Clock,
  Utensils,
  GlassWater,
  Palette,
  Sparkles,
  RotateCcw,
  AlertCircle,
  Check,
  Wine,
  ShieldCheck,
} from 'lucide-react';
import { PartyPlanInputs, EventType } from '../types';

interface PlannerFormProps {
  inputs: PartyPlanInputs;
  onChange: (inputs: PartyPlanInputs) => void;
  onSubmit: () => void;
  onReset: () => void;
  isLoading: boolean;
}

const EVENT_TYPES: EventType[] = [
  'Wedding Reception',
  'Birthday Party',
  'Backyard BBQ / Cookout',
  'Cocktail Party',
  'Baby Shower',
  'Dinner Party',
  'Game Night / Tailgate',
  'Graduation Party',
  'Holiday Gathering',
  'Kids Birthday Party',
  'Anniversary Celebration',
  'Housewarming',
  'Other',
];

const FOOD_SUGGESTIONS = [
  'Finger Foods, Appetizers & Charcuterie',
  'Full Meal / Warm Buffet (Pasta, Salad, Bread)',
  'Backyard BBQ & Grilling (Burgers, Dogs, Sides)',
  'Taco Fiesta & Nacho Bar',
  'Pizza Party & Crisp Salads',
  'Dessert Bar & Celebration Cake',
  'Mediterranean Mezze & Skewers',
  'Brunch & Pastry Spread',
];

const DRINK_SUGGESTIONS = [
  { label: 'Sparkling Punch, Sodas & Water (Non-Alcoholic)', isAlcohol: false },
  { label: 'Mocktail Station & Infused Waters (Non-Alcoholic)', isAlcohol: false },
  { label: 'Craft Sodas, Iced Teas & Lemonade (Non-Alcoholic)', isAlcohol: false },
  { label: 'Beer & Wine Selection + Soft Drinks (Alcoholic)', isAlcohol: true },
  { label: 'Full Cocktail Bar & Signature Drinks (Alcoholic)', isAlcohol: true },
  { label: 'Coffee & Tea Bar + Light Refreshments (Non-Alcoholic)', isAlcohol: false },
];

const DIETARY_OPTIONS = [
  'Vegetarian',
  'Vegan',
  'Gluten-Free',
  'Nut-Free',
  'Dairy-Free',
  'Halal',
  'Kosher',
  'Low-Carb / Keto',
];

export const PlannerForm: React.FC<PlannerFormProps> = ({
  inputs,
  onChange,
  onSubmit,
  onReset,
  isLoading,
}) => {
  const [customDiet, setCustomDiet] = useState('');

  const handleFieldChange = (field: keyof PartyPlanInputs, value: any) => {
    onChange({
      ...inputs,
      [field]: value,
    });
  };

  const toggleDietary = (option: string) => {
    const current = inputs.dietaryRestrictions || [];
    if (current.includes(option)) {
      handleFieldChange('dietaryRestrictions', current.filter((o) => o !== option));
    } else {
      handleFieldChange('dietaryRestrictions', [...current, option]);
    }
  };

  const addCustomDietary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customDiet.trim()) return;
    if (!inputs.dietaryRestrictions.includes(customDiet.trim())) {
      handleFieldChange('dietaryRestrictions', [...inputs.dietaryRestrictions, customDiet.trim()]);
    }
    setCustomDiet('');
  };

  const totalGuests = Number(inputs.adults || 0) + Number(inputs.children || 0);
  const costPerPerson = totalGuests > 0 && inputs.budget > 0 ? (inputs.budget / totalGuests).toFixed(2) : '0.00';

  const isTightBudget = totalGuests > 0 && inputs.budget > 0 && inputs.budget / totalGuests < 6.0;

  return (
    <div className="bg-white rounded-[32px] sm:rounded-[40px] shadow-2xl shadow-rose-200/50 flex flex-col border-4 border-rose-100 overflow-hidden">
      {/* Header Banner */}
      <div className="bg-rose-500 p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black tracking-tight leading-tight">EVENT PARAMETERS</h2>
          <p className="text-rose-100 text-xs mt-1 font-bold uppercase tracking-widest">
            AI Shopping Agent • Strict Budget Compliance
          </p>
        </div>
        <div className="flex items-center space-x-2 self-start sm:self-center">
          <div className="flex items-center space-x-1.5 bg-white/20 text-white backdrop-blur-sm border border-white/30 px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Hard Budget Ceiling</span>
          </div>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="p-6 sm:p-8 space-y-6"
      >
        {/* Row 1: Event Type & Duration */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label htmlFor="select-event-type" className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-rose-400 ml-1 flex items-center gap-1">
              Event Type <span className="text-rose-600">*</span>
            </label>
            <select
              id="select-event-type"
              value={inputs.eventType}
              onChange={(e) => handleFieldChange('eventType', e.target.value)}
              className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-4 py-3 text-sm font-medium text-slate-800 focus:outline-none focus:border-rose-300 focus:bg-white transition-all cursor-pointer"
              required
            >
              {EVENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="input-duration" className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-rose-400 ml-1 flex items-center justify-between">
              <span>Event Duration</span>
              <span className="text-slate-400 font-bold lowercase">{inputs.durationHours} hrs</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                <Clock className="w-4 h-4" />
              </div>
              <input
                id="input-duration"
                type="number"
                min="1"
                max="24"
                step="0.5"
                value={inputs.durationHours}
                onChange={(e) => handleFieldChange('durationHours', parseFloat(e.target.value) || 1)}
                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl pl-11 pr-4 py-3 text-sm font-medium text-slate-800 focus:outline-none focus:border-rose-300 focus:bg-white transition-all"
                required
              />
            </div>
          </div>
        </div>

        {/* Row 2: Guests (Adults & Children) & Budget */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {/* Adults */}
          <div className="space-y-1.5">
            <label htmlFor="input-adults" className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-rose-400 ml-1 flex items-center gap-1">
              Adults <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                <Users className="w-4 h-4" />
              </div>
              <input
                id="input-adults"
                type="number"
                min="0"
                max="1000"
                value={inputs.adults}
                onChange={(e) => handleFieldChange('adults', Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl pl-11 pr-4 py-3 text-sm font-medium text-slate-800 focus:outline-none focus:border-rose-300 focus:bg-white transition-all"
                required
              />
            </div>
            <span className="text-[10px] font-bold text-slate-400 ml-1 block uppercase tracking-wider">1.0 portion / adult</span>
          </div>

          {/* Children */}
          <div className="space-y-1.5">
            <label htmlFor="input-children" className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-rose-400 ml-1">
              Children
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-emerald-500">
                <Users className="w-4 h-4" />
              </div>
              <input
                id="input-children"
                type="number"
                min="0"
                max="500"
                value={inputs.children}
                onChange={(e) => handleFieldChange('children', Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl pl-11 pr-4 py-3 text-sm font-medium text-slate-800 focus:outline-none focus:border-rose-300 focus:bg-white transition-all"
              />
            </div>
            <span className="text-[10px] font-bold text-emerald-600 ml-1 block uppercase tracking-wider">0.5 portion scaling</span>
          </div>

          {/* Total Budget (Hard Limit) */}
          <div className="space-y-1.5">
            <label htmlFor="input-budget" className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-rose-500 ml-1 flex items-center justify-between">
              <span>Budget ($ USD) <span className="text-rose-600">*</span></span>
              <span className="text-[9px] bg-rose-100 text-rose-600 px-2 py-0.5 rounded-full font-black">HARD CAP</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-rose-500 font-bold">
                <DollarSign className="w-4 h-4" />
              </div>
              <input
                id="input-budget"
                type="number"
                min="10"
                max="50000"
                step="1"
                value={inputs.budget}
                onChange={(e) => handleFieldChange('budget', Math.max(1, parseFloat(e.target.value) || 1))}
                className="w-full bg-rose-50/50 border-2 border-rose-200 rounded-2xl pl-10 pr-4 py-3 text-base font-black text-rose-600 focus:outline-none focus:border-rose-400 focus:bg-white transition-all"
                required
              />
            </div>
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 ml-1 uppercase tracking-wider">
              <span>Guests: {totalGuests}</span>
              <span className={isTightBudget ? 'text-amber-600 font-black' : 'text-slate-600'}>
                ${costPerPerson}/person
              </span>
            </div>
          </div>
        </div>

        {/* Tight Budget Warning Helper */}
        {isTightBudget && (
          <div className="p-4 bg-amber-50 border-2 border-amber-200 rounded-2xl flex items-start space-x-3 text-xs text-amber-950">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-900">High Guest-to-Budget Ratio (${costPerPerson}/guest)</p>
              <p className="text-amber-800 text-[11px] mt-0.5 leading-relaxed">
                The AI shopping agent will automatically prioritize high-yield bulk wholesale alternatives (sheet cakes, punch dispensers, family trays) to strictly stay within your ${inputs.budget} limit.
              </p>
            </div>
          </div>
        )}

        {/* Row 3: Food Preferences & Drink Preferences */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Food Preferences */}
          <div className="space-y-1.5">
            <label htmlFor="input-food-preferences" className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-rose-400 ml-1 flex items-center gap-1.5">
              <Utensils className="w-3.5 h-3.5 text-amber-500" />
              <span>Food Preferences & Menu Style</span>
            </label>
            <input
              id="input-food-preferences"
              type="text"
              value={inputs.foodPreferences}
              onChange={(e) => handleFieldChange('foodPreferences', e.target.value)}
              placeholder="e.g. Sliders, Fruit Skewers, BBQ, Pasta Buffet, Finger Bites"
              className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-4 py-3 text-sm font-medium text-slate-800 focus:outline-none focus:border-rose-300 focus:bg-white transition-all"
              required
            />
            {/* Suggestions Chips */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {FOOD_SUGGESTIONS.slice(0, 4).map((sugg, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => handleFieldChange('foodPreferences', sugg)}
                  className="px-2.5 py-1 text-[10px] font-bold bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-600 rounded-xl border border-slate-200 transition-colors cursor-pointer"
                >
                  {sugg.split('/')[0].split(',')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Drink Preferences */}
          <div className="space-y-1.5">
            <label htmlFor="input-drink-preferences" className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-rose-400 ml-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <GlassWater className="w-3.5 h-3.5 text-sky-500" />
                <span>Drink Preferences</span>
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Alcoholic only if chosen</span>
            </label>
            <select
              id="input-drink-preferences"
              value={inputs.drinkPreferences}
              onChange={(e) => handleFieldChange('drinkPreferences', e.target.value)}
              className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-4 py-3 text-sm font-medium text-slate-800 focus:outline-none focus:border-rose-300 focus:bg-white transition-all cursor-pointer"
            >
              {DRINK_SUGGESTIONS.map((ds, idx) => (
                <option key={idx} value={ds.label}>
                  {ds.label}
                </option>
              ))}
            </select>
            <div className="pt-1">
              {inputs.drinkPreferences.toLowerCase().includes('beer') ||
              inputs.drinkPreferences.toLowerCase().includes('wine') ||
              inputs.drinkPreferences.toLowerCase().includes('cocktail') ? (
                <span className="inline-flex items-center text-[10px] font-black uppercase tracking-wider text-purple-700 bg-purple-100 px-3 py-1 rounded-full border border-purple-200">
                  <Wine className="w-3 h-3 mr-1 text-purple-600" />
                  Alcohol Permitted
                </span>
              ) : (
                <span className="inline-flex items-center text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200">
                  <GlassWater className="w-3 h-3 mr-1 text-emerald-600" />
                  100% Non-Alcoholic / Family
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Row 4: Theme / Style & Dietary Restrictions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Theme */}
          <div className="space-y-1.5">
            <label htmlFor="input-theme" className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-rose-400 ml-1 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-pink-500" />
              <span>Theme & Style</span>
            </label>
            <input
              id="input-theme"
              type="text"
              value={inputs.theme}
              onChange={(e) => handleFieldChange('theme', e.target.value)}
              placeholder="e.g. Outer Space Adventure, Rustic Romance, Boho Chic"
              className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-4 py-3 text-sm font-medium text-slate-800 focus:outline-none focus:border-rose-300 focus:bg-white transition-all"
            />
          </div>

          {/* Dietary Restrictions */}
          <div className="space-y-1.5">
            <label className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-rose-400 ml-1 block">
              Dietary Needs
            </label>
            <div className="flex flex-wrap gap-1.5">
              {DIETARY_OPTIONS.map((option) => {
                const isSelected = inputs.dietaryRestrictions.includes(option);
                return (
                  <button
                    key={option}
                    type="button"
                    id={`btn-diet-${option.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                    onClick={() => toggleDietary(option)}
                    className={`px-3 py-1.5 text-xs rounded-xl font-bold transition-all flex items-center space-x-1 cursor-pointer active:scale-95 ${
                      isSelected
                        ? 'bg-rose-500 text-white shadow-md shadow-rose-200'
                        : 'bg-slate-50 text-slate-600 hover:bg-rose-50 hover:text-rose-600 border border-slate-200'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 mr-0.5" />}
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>

            {/* Custom Dietary input */}
            <div className="flex items-center space-x-2 pt-1">
              <input
                type="text"
                placeholder="Nut-free, Gluten-free..."
                value={customDiet}
                onChange={(e) => setCustomDiet(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomDietary(e);
                  }
                }}
                className="flex-1 bg-slate-50 border-2 border-slate-100 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-rose-300 focus:bg-white"
              />
              <button
                type="button"
                onClick={addCustomDietary}
                className="px-3 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-700 text-xs font-bold rounded-xl transition-colors cursor-pointer uppercase tracking-wider"
              >
                + Add
              </button>
            </div>
          </div>
        </div>

        {/* Row 5: Optional Notes */}
        <div className="space-y-1.5">
          <label htmlFor="input-optional-notes" className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-rose-400 ml-1 flex items-center justify-between">
            <span>Optional Notes & Special Requests</span>
            <span className="text-slate-400 font-medium">Kitchen constraints, special requests, venue details</span>
          </label>
          <input
            id="input-optional-notes"
            type="text"
            value={inputs.optionalNotes || ''}
            onChange={(e) => handleFieldChange('optionalNotes', e.target.value)}
            placeholder="e.g. No oven on site (cold / self-serve only), outdoor lawn setup, bride loves raspberry flavor"
            className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-4 py-3 text-sm font-medium text-slate-800 focus:outline-none focus:border-rose-300 focus:bg-white transition-all"
          />
        </div>

        {/* Action Buttons */}
        <div className="pt-4 border-t-2 border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            id="btn-start-over"
            onClick={onReset}
            disabled={isLoading}
            className="w-full sm:w-auto px-6 py-3.5 text-xs font-black uppercase tracking-widest text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-2xl transition-all flex items-center justify-center space-x-2 cursor-pointer active:scale-95"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Start Over</span>
          </button>

          <button
            type="submit"
            id="btn-generate-shopping-list"
            disabled={isLoading}
            className="w-full sm:w-auto px-8 py-4 bg-rose-500 hover:bg-rose-600 text-white text-sm font-black rounded-3xl shadow-lg shadow-rose-200 transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-widest active:scale-95"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Optimizing Portions & Budget...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-rose-200" />
                <span>Generate Shopping List</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
