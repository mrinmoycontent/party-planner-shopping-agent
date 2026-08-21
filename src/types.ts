export type EventType =
  | 'Wedding Reception'
  | 'Birthday Party'
  | 'Backyard BBQ / Cookout'
  | 'Cocktail Party'
  | 'Baby Shower'
  | 'Dinner Party'
  | 'Game Night / Tailgate'
  | 'Graduation Party'
  | 'Holiday Gathering'
  | 'Kids Birthday Party'
  | 'Anniversary Celebration'
  | 'Housewarming'
  | 'Other';

export type StoreCategory =
  | 'Supermarket / Grocery'
  | 'Wholesale Club'
  | 'Bakery'
  | 'Farmers / Local Market'
  | 'Party Supplies'
  | 'Beverage Store'
  | 'Online / Delivery';

export interface ShoppingItem {
  id: string;
  name: string;
  category: StoreCategory;
  quantity: string;
  quantityNumber?: number;
  unitPrice: number;
  estimatedPrice: number;
  reason: string;
  isEssential: boolean;
  checked?: boolean;
}

export interface SignatureDrink {
  name: string;
  isAlcoholic: boolean;
  servings: number;
  description: string;
  ingredients: {
    item: string;
    amount: string;
    notes?: string;
  }[];
  instructions: string[];
  glasswareAndGarnish: string;
}

export interface BudgetAdjustment {
  category: string;
  title: string;
  description: string;
  estimatedSavings: number;
}

export interface PrepTimelineStep {
  timeframe: string;
  title: string;
  tasks: string[];
}

export interface PrepNotes {
  timeline: PrepTimelineStep[];
  iceRequirementLbs: number;
  tablewareCount: {
    plates: number;
    cups: number;
    napkins: number;
    cutlerySets: number;
  };
  generalTips: string[];
}

export interface PartyPlan {
  id: string;
  timestamp: number;
  inputs: PartyPlanInputs;
  title: string;
  eventSummary: string;
  guestCount: {
    adults: number;
    children: number;
    total: number;
    equivalentPortions: number;
  };
  budget: number;
  estimatedTotal: number;
  remainingBudget: number;
  costPerGuest: number;
  isWithinBudget: boolean;
  shoppingList: ShoppingItem[];
  budgetAdjustments: BudgetAdjustment[];
  signatureDrink: SignatureDrink;
  prepNotes: PrepNotes;
}

export interface PartyPlanInputs {
  eventType: EventType | string;
  adults: number;
  children: number;
  durationHours: number;
  budget: number;
  foodPreferences: string;
  drinkPreferences: string;
  theme: string;
  dietaryRestrictions: string[];
  optionalNotes?: string;
}
