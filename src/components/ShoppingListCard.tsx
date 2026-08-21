import React, { useState } from 'react';
import {
  ShoppingBag,
  Store,
  Check,
  Plus,
  Trash2,
  Search,
  CheckSquare,
  Square,
  Sparkles,
  DollarSign,
  Tag,
  HelpCircle,
} from 'lucide-react';
import { ShoppingItem, StoreCategory } from '../types';

interface ShoppingListCardProps {
  items: ShoppingItem[];
  onToggleItemCheck: (id: string) => void;
  onUpdateItemQuantity: (id: string, delta: number) => void;
  onDeleteItem: (id: string) => void;
  onAddItem: (item: Omit<ShoppingItem, 'id'>) => void;
  budget: number;
}

const CATEGORY_COLORS: { [key in StoreCategory]?: { bg: string; text: string; border: string; badge: string } } = {
  'Supermarket / Grocery': { bg: 'bg-sky-50/50', text: 'text-sky-800', border: 'border-sky-200', badge: 'bg-sky-100 text-sky-600' },
  'Wholesale Club': { bg: 'bg-blue-50/50', text: 'text-blue-800', border: 'border-blue-200', badge: 'bg-blue-100 text-blue-700' },
  'Bakery': { bg: 'bg-amber-50/50', text: 'text-amber-800', border: 'border-amber-200', badge: 'bg-amber-100 text-amber-800' },
  'Farmers / Local Market': { bg: 'bg-emerald-50/50', text: 'text-emerald-800', border: 'border-emerald-200', badge: 'bg-emerald-100 text-emerald-700' },
  'Party Supplies': { bg: 'bg-violet-50/50', text: 'text-violet-800', border: 'border-violet-200', badge: 'bg-violet-100 text-violet-700' },
  'Beverage Store': { bg: 'bg-indigo-50/50', text: 'text-indigo-800', border: 'border-indigo-200', badge: 'bg-indigo-100 text-indigo-700' },
  'Online / Delivery': { bg: 'bg-cyan-50/50', text: 'text-cyan-800', border: 'border-cyan-200', badge: 'bg-cyan-100 text-cyan-700' },
};

const ALL_CATEGORIES: StoreCategory[] = [
  'Supermarket / Grocery',
  'Wholesale Club',
  'Bakery',
  'Farmers / Local Market',
  'Party Supplies',
  'Beverage Store',
  'Online / Delivery',
];

export const ShoppingListCard: React.FC<ShoppingListCardProps> = ({
  items,
  onToggleItemCheck,
  onUpdateItemQuantity,
  onDeleteItem,
  onAddItem,
  budget,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isAddingItem, setIsAddingItem] = useState(false);

  // New item form state
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState<StoreCategory>('Supermarket / Grocery');
  const [newItemQty, setNewItemQty] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [newItemReason, setNewItemReason] = useState('');
  const [newItemEssential, setNewItemEssential] = useState(true);

  const handleAddNewItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim() || !newItemPrice) return;
    const priceNum = Math.max(0, parseFloat(newItemPrice) || 0);

    onAddItem({
      name: newItemName.trim(),
      category: newItemCategory,
      quantity: newItemQty.trim() || '1 pack',
      unitPrice: priceNum,
      estimatedPrice: priceNum,
      reason: newItemReason.trim() || 'User added item',
      isEssential: newItemEssential,
      checked: false,
    });

    // Reset
    setNewItemName('');
    setNewItemQty('');
    setNewItemPrice('');
    setNewItemReason('');
    setIsAddingItem(false);
  };

  // Filter items
  const filteredItems = items.filter((item) => {
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.reason.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  // Calculate current subtotal of all items
  const totalCost = items.reduce((sum, item) => sum + item.estimatedPrice, 0);
  const checkedCount = items.filter((item) => item.checked).length;

  // Group items by category for structured render
  const categoriesInList: StoreCategory[] = Array.from(new Set(items.map((i) => i.category)));

  return (
    <div className="bg-white rounded-[32px] sm:rounded-[40px] p-6 shadow-sm border-2 border-white flex flex-col space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">SHOPPING LIST</h3>
              <span className="text-[10px] font-black uppercase tracking-wider text-rose-500 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-100">
                {checkedCount} / {items.length} Checked
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Categorized by store department with realistic price estimates
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setIsAddingItem(!isAddingItem)}
            className="w-full sm:w-auto px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white font-black text-xs rounded-2xl transition-all shadow-md shadow-rose-200 flex items-center justify-center space-x-1.5 cursor-pointer uppercase tracking-wider active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Item</span>
          </button>
        </div>
      </div>

      {/* Add Custom Item Drawer / Inline Form */}
      {isAddingItem && (
        <form onSubmit={handleAddNewItem} className="p-5 bg-rose-50/60 border-2 border-rose-100 rounded-3xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black text-rose-600 uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-rose-500" />
              Add Custom Grocery / Party Item
            </span>
            <button
              type="button"
              onClick={() => setIsAddingItem(false)}
              className="text-xs font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Item name (e.g. Sourdough Loaf)"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              className="px-3.5 py-2.5 bg-white border border-rose-200 rounded-xl text-xs font-medium focus:ring-1 focus:ring-rose-500 outline-none"
              required
            />
            <select
              value={newItemCategory}
              onChange={(e) => setNewItemCategory(e.target.value as StoreCategory)}
              className="px-3.5 py-2.5 bg-white border border-rose-200 rounded-xl text-xs font-medium focus:ring-1 focus:ring-rose-500 outline-none cursor-pointer"
            >
              {ALL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Quantity (e.g. 2 packs)"
              value={newItemQty}
              onChange={(e) => setNewItemQty(e.target.value)}
              className="px-3.5 py-2.5 bg-white border border-rose-200 rounded-xl text-xs font-medium focus:ring-1 focus:ring-rose-500 outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-xs font-bold">
                $
              </div>
              <input
                type="number"
                step="0.1"
                min="0"
                placeholder="Estimated price ($)"
                value={newItemPrice}
                onChange={(e) => setNewItemPrice(e.target.value)}
                className="w-full pl-8 pr-3.5 py-2.5 bg-white border border-rose-200 rounded-xl text-xs font-medium focus:ring-1 focus:ring-rose-500 outline-none"
                required
              />
            </div>
            <input
              type="text"
              placeholder="Reason / notes (optional)"
              value={newItemReason}
              onChange={(e) => setNewItemReason(e.target.value)}
              className="px-3.5 py-2.5 bg-white border border-rose-200 rounded-xl text-xs font-medium focus:ring-1 focus:ring-rose-500 outline-none"
            />
            <div className="flex items-center space-x-2">
              <button
                type="submit"
                className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer uppercase tracking-wider"
              >
                Add to List
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filters: Category Pills & Search */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-1">
        {/* Search */}
        <div className="relative w-full md:w-64">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-3.5 h-3.5" />
          </div>
          <input
            type="text"
            placeholder="Search items, stores, notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-800 focus:bg-white focus:border-rose-300 outline-none transition-all"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 md:pb-0">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`px-3 py-1.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
              selectedCategory === 'All'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            All ({items.length})
          </button>
          {categoriesInList.map((cat) => {
            const count = items.filter((i) => i.category === cat).length;
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-sm font-black'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {cat.split('/')[0].trim()} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Items List */}
      <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
        {filteredItems.length === 0 ? (
          <div className="p-12 text-center text-slate-400 bg-slate-50/50 rounded-3xl">
            <Store className="w-8 h-8 mx-auto mb-2 opacity-50 text-rose-300" />
            <p className="text-sm font-medium">No items match your filter.</p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const style = CATEGORY_COLORS[item.category] || {
              bg: 'bg-slate-50',
              text: 'text-slate-800',
              border: 'border-slate-200',
              badge: 'bg-slate-100 text-slate-800',
            };

            return (
              <div
                key={item.id}
                id={`item-row-${item.id}`}
                className={`p-3.5 bg-slate-50/80 rounded-2xl border border-slate-100/90 hover:bg-slate-100/80 transition-colors flex items-center justify-between gap-3 ${
                  item.checked ? 'bg-slate-100/50 opacity-60' : ''
                }`}
              >
                {/* Left: Checkbox & Item Details */}
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => onToggleItemCheck(item.id)}
                    className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer flex-shrink-0"
                    title={item.checked ? 'Mark unacquired' : 'Mark acquired'}
                  >
                    {item.checked ? (
                      <CheckSquare className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-300 hover:text-slate-400" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-sm font-bold text-slate-900 ${
                          item.checked ? 'line-through text-slate-400' : ''
                        }`}
                      >
                        {item.name}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${style.badge}`}>
                        {item.category}
                      </span>
                      {item.isEssential && (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-slate-200/70 text-slate-600">
                          Essential
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-0.5">
                      <span className="font-semibold text-slate-700">
                        Qty: {item.quantity}
                      </span>
                      {item.reason && (
                        <span className="text-slate-500 italic">
                          • {item.reason}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Quantity Adjusters, Price & Delete */}
                <div className="flex items-center space-x-3 flex-shrink-0">
                  {/* Quick +/- scaler */}
                  <div className="hidden sm:flex items-center space-x-1 bg-white rounded-xl p-0.5 border border-slate-200 shadow-2xs">
                    <button
                      type="button"
                      onClick={() => onUpdateItemQuantity(item.id, -0.25)}
                      className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
                      title="Decrease quantity by 25%"
                    >
                      -
                    </button>
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 px-1">Scale</span>
                    <button
                      type="button"
                      onClick={() => onUpdateItemQuantity(item.id, 0.25)}
                      className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
                      title="Increase quantity by 25%"
                    >
                      +
                    </button>
                  </div>

                  {/* Price Estimate */}
                  <div className="text-right min-w-[70px]">
                    <div className="text-sm font-black text-slate-900">
                      ${item.estimatedPrice.toFixed(2)}
                    </div>
                    <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                      est. price
                    </div>
                  </div>

                  {/* Delete Item */}
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    className="p-1 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Price Note */}
      <div className="bg-slate-50 px-5 py-3 rounded-2xl flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
        <div className="flex items-center space-x-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
          <span>All prices are realistic regional supermarket & wholesale estimates.</span>
        </div>
        <div className="font-bold text-slate-700">
          List Subtotal: <span className="text-slate-900 font-black">${totalCost.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};
