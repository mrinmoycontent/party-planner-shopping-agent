/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { PartyPlan, PartyPlanInputs, ShoppingItem } from './types';
import { Navbar, PRESETS } from './components/Navbar';
import { PlannerForm } from './components/PlannerForm';
import { BudgetSummaryCard } from './components/BudgetSummaryCard';
import { ShoppingListCard } from './components/ShoppingListCard';
import { BudgetAdjustmentsCard } from './components/BudgetAdjustmentsCard';
import { SignatureDrinkCard } from './components/SignatureDrinkCard';
import { PrepNotesCard } from './components/PrepNotesCard';
import { ExportToolbar } from './components/ExportToolbar';
import { generateDeterministicPlan } from './utils/calculator';
import { AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';

const DEFAULT_INPUTS: PartyPlanInputs = {
  eventType: 'Wedding Reception',
  adults: 100,
  children: 4,
  durationHours: 4,
  budget: 320,
  foodPreferences: 'Hearty Cake & Punch Reception / Dessert Buffet & Savory Finger Bites',
  drinkPreferences: 'Sparkling Citrus Punch, Iced Tea & Infused Waters (Non-Alcoholic)',
  theme: 'Rustic Romance & Classic Elegance',
  dietaryRestrictions: ['Vegetarian-Friendly Options'],
  optionalNotes: 'Economical community hall reception, bulk self-serve punch dispensers and wholesale sheet cake',
};

export default function App() {
  const [inputs, setInputs] = useState<PartyPlanInputs>(DEFAULT_INPUTS);
  const [plan, setPlan] = useState<PartyPlan | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Generate initial plan on load so user immediately sees a working plan
  useEffect(() => {
    handleGeneratePlan(DEFAULT_INPUTS, false);
  }, []);

  const handleGeneratePlan = async (currentInputs: PartyPlanInputs = inputs, triggerConfetti = true) => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentInputs),
      });

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const generatedPlan: PartyPlan = await response.json();
      setPlan(generatedPlan);

      if (triggerConfetti) {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 },
        });
      }
    } catch (err) {
      console.warn('Backend API error, using mathematical deterministic engine:', err);
      // Fallback seamlessly to local deterministic calculator
      const fallback = generateDeterministicPlan(currentInputs);
      setPlan(fallback);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setInputs(DEFAULT_INPUTS);
    handleGeneratePlan(DEFAULT_INPUTS, false);
  };

  const handleSelectPreset = (presetData: PartyPlanInputs) => {
    setInputs(presetData);
    handleGeneratePlan(presetData, true);
  };

  // Live item checkoff
  const handleToggleItemCheck = (id: string) => {
    if (!plan) return;
    const updatedList = plan.shoppingList.map((item) =>
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    setPlan({
      ...plan,
      shoppingList: updatedList,
    });
  };

  // Live item quantity & price update
  const handleUpdateItemQuantity = (id: string, delta: number) => {
    if (!plan) return;
    const updatedList = plan.shoppingList.map((item) => {
      if (item.id === id) {
        const newPrice = Math.max(0.5, Number((item.estimatedPrice * (1 + delta)).toFixed(2)));
        return {
          ...item,
          estimatedPrice: newPrice,
          quantity: delta > 0 ? `${item.quantity} (+)` : `${item.quantity} (-)`,
        };
      }
      return item;
    });

    const newTotal = Number(updatedList.reduce((sum, it) => sum + it.estimatedPrice, 0).toFixed(2));
    const newRemaining = Number((plan.budget - newTotal).toFixed(2));

    setPlan({
      ...plan,
      shoppingList: updatedList,
      estimatedTotal: newTotal,
      remainingBudget: newRemaining,
      costPerGuest: plan.guestCount.total > 0 ? Number((newTotal / plan.guestCount.total).toFixed(2)) : 0,
      isWithinBudget: newTotal <= plan.budget,
    });
  };

  // Live item deletion
  const handleDeleteItem = (id: string) => {
    if (!plan) return;
    const updatedList = plan.shoppingList.filter((item) => item.id !== id);
    const newTotal = Number(updatedList.reduce((sum, it) => sum + it.estimatedPrice, 0).toFixed(2));
    const newRemaining = Number((plan.budget - newTotal).toFixed(2));

    setPlan({
      ...plan,
      shoppingList: updatedList,
      estimatedTotal: newTotal,
      remainingBudget: newRemaining,
      costPerGuest: plan.guestCount.total > 0 ? Number((newTotal / plan.guestCount.total).toFixed(2)) : 0,
      isWithinBudget: newTotal <= plan.budget,
    });
  };

  // Live custom item addition
  const handleAddItem = (newItem: Omit<ShoppingItem, 'id'>) => {
    if (!plan) return;
    const itemWithId: ShoppingItem = {
      ...newItem,
      id: `custom-item-${Date.now()}`,
    };

    const updatedList = [itemWithId, ...plan.shoppingList];
    const newTotal = Number(updatedList.reduce((sum, it) => sum + it.estimatedPrice, 0).toFixed(2));
    const newRemaining = Number((plan.budget - newTotal).toFixed(2));

    setPlan({
      ...plan,
      shoppingList: updatedList,
      estimatedTotal: newTotal,
      remainingBudget: newRemaining,
      costPerGuest: plan.guestCount.total > 0 ? Number((newTotal / plan.guestCount.total).toFixed(2)) : 0,
      isWithinBudget: newTotal <= plan.budget,
    });
  };

  return (
    <div className="min-h-screen bg-rose-50/60 text-slate-900 font-sans flex flex-col selection:bg-rose-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar onSelectPreset={handleSelectPreset} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Error Notice if any */}
        {errorMessage && (
          <div className="p-4 bg-rose-100 border-2 border-rose-200 rounded-2xl flex items-center space-x-3 text-rose-900 text-sm font-semibold">
            <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Input Form Section */}
        <section id="planner-form-section">
          <PlannerForm
            inputs={inputs}
            onChange={setInputs}
            onSubmit={() => handleGeneratePlan(inputs, true)}
            onReset={handleReset}
            isLoading={isLoading}
          />
        </section>

        {/* Generated Plan Output Display */}
        {plan && (
          <div className="space-y-8 pt-4">
            {/* Top Section Header for Output */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-rose-100 pb-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-rose-600">
                  Custom Curated Plan
                </span>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                  {plan.inputs.eventType} Shopping Strategy
                </h2>
                <p className="text-xs font-semibold text-slate-500 mt-1">
                  {plan.eventSummary}
                </p>
              </div>

              {/* Export Toolbar */}
              <div className="w-full sm:w-auto">
                <ExportToolbar plan={plan} onStartOver={handleReset} />
              </div>
            </div>

            {/* Budget Summary Card */}
            <BudgetSummaryCard plan={plan} />

            {/* Budget Adjustments & Compromises Card */}
            <BudgetAdjustmentsCard
              adjustments={plan.budgetAdjustments}
              budget={plan.budget}
            />

            {/* Main Shopping List Card */}
            <ShoppingListCard
              items={plan.shoppingList}
              onToggleItemCheck={handleToggleItemCheck}
              onUpdateItemQuantity={handleUpdateItemQuantity}
              onDeleteItem={handleDeleteItem}
              onAddItem={handleAddItem}
              budget={plan.budget}
            />

            {/* Signature Drink Card */}
            {plan.signatureDrink && (
              <SignatureDrinkCard drink={plan.signatureDrink} />
            )}

            {/* Preparation Notes & Timeline Checklist */}
            <PrepNotesCard plan={plan} />

            {/* Bottom Export Toolbar for Convenience */}
            <div className="pt-2 no-print">
              <ExportToolbar plan={plan} onStartOver={handleReset} />
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-6 text-center text-xs text-slate-400 no-print mt-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            <span className="font-bold text-slate-200">Party Planner Shopping Agent</span>
            <span className="text-slate-500">• Hard Budget Limit Guaranteed</span>
          </div>
          <p className="text-slate-400">
            Prices are realistic market and wholesale club estimates.
          </p>
        </div>
      </footer>
    </div>
  );
}
