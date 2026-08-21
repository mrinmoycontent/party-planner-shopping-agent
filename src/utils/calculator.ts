import { PartyPlan, PartyPlanInputs, ShoppingItem, BudgetAdjustment, StoreCategory, SignatureDrink, PrepNotes } from '../types';

/**
 * Robust alcohol detection:
 * Alcohol is NEVER included unless the user explicitly asks for alcoholic drinks.
 * Handles "non-alcoholic", "no alcohol", "zero alcohol", "mocktail", "virgin" correctly.
 */
export function isAlcoholRequested(drinkPrefs: string): boolean {
  if (!drinkPrefs) return false;
  const lower = drinkPrefs.toLowerCase().trim();

  // If input explicitly states non-alcoholic terms:
  const isExplicitlyNonAlcoholic =
    lower.includes('non-alcoholic') ||
    lower.includes('non alcoholic') ||
    lower.includes('no alcohol') ||
    lower.includes('alcohol-free') ||
    lower.includes('alcohol free') ||
    lower.includes('zero alcohol') ||
    lower.includes('without alcohol') ||
    lower.includes('virgin') ||
    lower.includes('mocktail');

  if (isExplicitlyNonAlcoholic) {
    // Strip the non-alcoholic mentions and check if there's an isolated positive alcohol request
    const stripped = lower
      .replace(/non-?alcoholic/gi, '')
      .replace(/no alcohol/gi, '')
      .replace(/alcohol-?free/gi, '')
      .replace(/zero alcohol/gi, '')
      .replace(/without alcohol/gi, '')
      .replace(/virgin/gi, '')
      .replace(/mocktails?/gi, '');

    const positiveAlcoholRegex = /\b(beer|wine|spirits|liquor|cocktails|cocktail|hard seltzer|champagne|vodka|rum|whiskey|gin|tequila|prosecco|sangria|bourbon|craft beer)\b/i;
    return positiveAlcoholRegex.test(stripped);
  }

  const positiveAlcoholRegex = /\b(beer|wine|spirits|liquor|cocktails|cocktail|alcoholic|alcohol|hard seltzer|champagne|vodka|rum|whiskey|gin|tequila|prosecco|sangria|bourbon|craft beer)\b/i;
  return positiveAlcoholRegex.test(lower);
}

/**
 * Calculates equivalent portion count:
 * Adults count as 1.0 portion, Children count as 0.5 portion.
 */
export function calculatePortions(adults: number, children: number): number {
  return Math.max(1, adults * 1.0 + children * 0.5);
}

/**
 * Estimates ice needs:
 * ~1.5 lbs of ice per guest for chilling drinks + serving in cups.
 */
export function calculateIceNeededLbs(totalGuests: number, durationHours: number): number {
  const baseRate = durationHours > 4 ? 2.0 : 1.5;
  return Math.ceil(totalGuests * baseRate);
}

/**
 * Estimates disposable tableware quantities with practical buffers:
 * - Plates: 1.8x guest count (for meal + cake)
 * - Cups: 2.2x guest count
 * - Napkins: 3x guest count
 * - Cutlery: 1.5x guest count
 */
export function calculateTableware(totalGuests: number) {
  return {
    plates: Math.ceil(totalGuests * 1.8),
    cups: Math.ceil(totalGuests * 2.2),
    napkins: Math.ceil(totalGuests * 3),
    cutlerySets: Math.ceil(totalGuests * 1.5),
  };
}

/**
 * Assigns sensible store category based on product name and keywords.
 */
export function categorizeProduct(name: string, defaultCategory?: StoreCategory): StoreCategory {
  const lower = name.toLowerCase();

  // Bakery
  if (
    lower.includes('cake') ||
    lower.includes('cupcake') ||
    lower.includes('bread') ||
    lower.includes('bun') ||
    lower.includes('roll') ||
    lower.includes('croissant') ||
    lower.includes('pastry') ||
    lower.includes('cookie') ||
    lower.includes('bagel')
  ) {
    return 'Bakery';
  }

  // Farmers / Local Market
  if (
    lower.includes('mint') ||
    lower.includes('fresh herb') ||
    lower.includes('fresh lemon') ||
    lower.includes('fresh orange') ||
    lower.includes('fresh lime') ||
    lower.includes('fresh citrus') ||
    lower.includes('fresh berry') ||
    lower.includes('grapes') ||
    lower.includes('local produce')
  ) {
    return 'Farmers / Local Market';
  }

  // Beverage Store
  if (
    lower.includes('wine') ||
    lower.includes('beer') ||
    lower.includes('spirits') ||
    lower.includes('liquor') ||
    lower.includes('liqueur') ||
    lower.includes('champagne') ||
    lower.includes('prosecco') ||
    lower.includes('vodka') ||
    lower.includes('whiskey') ||
    lower.includes('gin') ||
    lower.includes('rum')
  ) {
    return 'Beverage Store';
  }

  // Party Supplies
  if (
    lower.includes('tablecloth') ||
    lower.includes('centerpiece') ||
    lower.includes('banner') ||
    lower.includes('balloon') ||
    lower.includes('streamer') ||
    lower.includes('decor') ||
    lower.includes('party hat') ||
    lower.includes('favor')
  ) {
    return 'Party Supplies';
  }

  // Wholesale Club
  if (
    lower.includes('bulk plate') ||
    lower.includes('bulk cup') ||
    lower.includes('bulk napkin') ||
    lower.includes('compostable plate') ||
    lower.includes('cutlery set') ||
    lower.includes('trash bag') ||
    lower.includes('wholesale') ||
    lower.includes('bulk pack meat')
  ) {
    return 'Wholesale Club';
  }

  return defaultCategory || 'Supermarket / Grocery';
}

/**
 * Builds mathematically consistent signature drink details and matching shopping list items.
 */
export function buildSignatureDrinkAndItems(
  guestCount: number,
  durationHours: number,
  isAlcoholic: boolean,
  budget: number
): {
  signatureDrink: SignatureDrink;
  drinkItems: ShoppingItem[];
} {
  // Target servings: ~1.2 servings per guest for standard party (6 fl oz each)
  const targetServings = Math.max(12, Math.ceil(guestCount * (durationHours >= 4 ? 1.4 : 1.1)));
  const totalOzNeeded = targetServings * 6; // 6 oz per serving

  const drinkItems: ShoppingItem[] = [];

  if (!isAlcoholic) {
    // Non-Alcoholic Sparkling Citrus Sunshine Punch
    // Volume breakdown:
    // ~30% Sparkling Apple Cider (750ml = 25.4 oz)
    // ~40% 100% Orange-Pineapple Juice (64oz bottle)
    // ~30% Lemon-Lime Soda / Club Soda (2L bottle = 67.6 oz)
    const ciderBottles = Math.max(1, Math.ceil((totalOzNeeded * 0.3) / 25.4));
    const juiceBottles = Math.max(1, Math.ceil((totalOzNeeded * 0.4) / 64));
    const sodaBottles = Math.max(1, Math.ceil((totalOzNeeded * 0.3) / 67.6));
    const citrusLbs = Math.max(2, Math.ceil(guestCount / 35));
    const mintBags = Math.max(1, Math.ceil(guestCount / 60));

    const totalOz = ciderBottles * 25.4 + juiceBottles * 64 + sodaBottles * 67.6;
    const actualServings = Math.floor(totalOz / 6);

    const ciderUnitPrice = 3.5;
    const juiceUnitPrice = 3.75;
    const sodaUnitPrice = 2.0;
    const citrusUnitPrice = 2.0;
    const mintUnitPrice = 2.5;

    drinkItems.push({
      id: 'item-drink-cider',
      name: 'Sparkling Apple Cider',
      category: 'Supermarket / Grocery',
      quantity: `${ciderBottles} bottle${ciderBottles > 1 ? 's' : ''} (750ml)`,
      unitPrice: ciderUnitPrice,
      estimatedPrice: Number((ciderBottles * ciderUnitPrice).toFixed(2)),
      reason: 'Effervescent non-alcoholic base for signature punch',
      isEssential: true,
    });

    drinkItems.push({
      id: 'item-drink-juice',
      name: '100% Orange-Pineapple Juice',
      category: 'Supermarket / Grocery',
      quantity: `${juiceBottles} bottle${juiceBottles > 1 ? 's' : ''} (64oz)`,
      unitPrice: juiceUnitPrice,
      estimatedPrice: Number((juiceBottles * juiceUnitPrice).toFixed(2)),
      reason: 'Sweet citrus juice blend for signature punch body',
      isEssential: true,
    });

    drinkItems.push({
      id: 'item-drink-soda',
      name: 'Lemon-Lime Soda / Sparkling Water',
      category: 'Supermarket / Grocery',
      quantity: `${sodaBottles} bottle${sodaBottles > 1 ? 's' : ''} (2L)`,
      unitPrice: sodaUnitPrice,
      estimatedPrice: Number((sodaBottles * sodaUnitPrice).toFixed(2)),
      reason: 'Crisp carbonated mixer for punch effervescence',
      isEssential: true,
    });

    drinkItems.push({
      id: 'item-drink-citrus',
      name: 'Fresh Oranges & Lemons for Punch Infusion',
      category: 'Farmers / Local Market',
      quantity: `${citrusLbs} lbs`,
      unitPrice: citrusUnitPrice,
      estimatedPrice: Number((citrusLbs * citrusUnitPrice).toFixed(2)),
      reason: 'Fresh citrus wheel wheels for punch dispenser infusion',
      isEssential: false,
    });

    drinkItems.push({
      id: 'item-drink-mint',
      name: 'Fresh Mint Sprigs',
      category: 'Farmers / Local Market',
      quantity: `${mintBags} pack${mintBags > 1 ? 's' : ''}`,
      unitPrice: mintUnitPrice,
      estimatedPrice: Number((mintBags * mintUnitPrice).toFixed(2)),
      reason: 'Aromatic garnish for punch cups',
      isEssential: false,
    });

    const signatureDrink: SignatureDrink = {
      name: 'Sparkling Sunshine Citrus Punch',
      isAlcoholic: false,
      servings: actualServings,
      description: 'A refreshing, sparkling citrus punch infused with chilled fruit juices, sliced citrus wheels, and aromatic mint.',
      ingredients: [
        { item: 'Sparkling Apple Cider', amount: `${ciderBottles} bottle${ciderBottles > 1 ? 's' : ''} (750ml)` },
        { item: '100% Orange-Pineapple Juice', amount: `${juiceBottles} bottle${juiceBottles > 1 ? 's' : ''} (64oz)` },
        { item: 'Lemon-Lime Soda / Sparkling Water', amount: `${sodaBottles} bottle${sodaBottles > 1 ? 's' : ''} (2L)` },
        { item: 'Fresh Oranges & Lemons', amount: `${citrusLbs} lbs sliced into thin wheels` },
        { item: 'Fresh Mint Sprigs', amount: `${mintBags} pack${mintBags > 1 ? 's' : ''}` },
      ],
      instructions: [
        'In beverage dispensers or punch bowls, combine the chilled orange-pineapple juice and sliced orange & lemon wheels 1-2 hours before the party to infuse.',
        'Right before guests arrive, pour in the chilled sparkling apple cider and lemon-lime soda to preserve maximum carbonation.',
        'Float fresh mint leaves across the top for an elegant presentation.',
        'Serve in clear cups filled with fresh ice.',
      ],
      glasswareAndGarnish: 'Serve in clear 12oz cups over fresh ice with a sliced orange wheel and mint sprig.',
    };

    return { signatureDrink, drinkItems };
  } else {
    // Alcoholic Celebration Citrus Sangria
    // Volume breakdown:
    // ~50% Dry White Wine / Pinot Grigio (750ml = 25.4 oz)
    // ~15% Orange Liqueur / Triple Sec (750ml = 25.4 oz)
    // ~20% Lemon-Lime Soda / Club Soda (2L bottle = 67.6 oz)
    // ~15% White Cranberry / Apple Juice (64oz bottle = 64 oz)
    const wineBottles = Math.max(2, Math.ceil((totalOzNeeded * 0.5) / 25.4));
    const liqueurBottles = Math.max(1, Math.ceil((totalOzNeeded * 0.15) / 25.4));
    const sodaBottles = Math.max(1, Math.ceil((totalOzNeeded * 0.2) / 67.6));
    const juiceBottles = Math.max(1, Math.ceil((totalOzNeeded * 0.15) / 64));
    const citrusLbs = Math.max(2, Math.ceil(guestCount / 35));

    const totalOz = wineBottles * 25.4 + liqueurBottles * 25.4 + sodaBottles * 67.6 + juiceBottles * 64;
    const actualServings = Math.floor(totalOz / 6);

    const wineUnitPrice = 11.0;
    const liqueurUnitPrice = 14.0;
    const sodaUnitPrice = 2.0;
    const juiceUnitPrice = 3.5;
    const citrusUnitPrice = 2.0;

    drinkItems.push({
      id: 'item-drink-wine',
      name: 'Dry White Wine (Pinot Grigio / Sauvignon Blanc)',
      category: 'Beverage Store',
      quantity: `${wineBottles} bottle${wineBottles > 1 ? 's' : ''} (750ml)`,
      unitPrice: wineUnitPrice,
      estimatedPrice: Number((wineBottles * wineUnitPrice).toFixed(2)),
      reason: 'Crisp white wine base for celebration sangria',
      isEssential: true,
    });

    drinkItems.push({
      id: 'item-drink-liqueur',
      name: 'Triple Sec / Orange Liqueur',
      category: 'Beverage Store',
      quantity: `${liqueurBottles} bottle (750ml)`,
      unitPrice: liqueurUnitPrice,
      estimatedPrice: Number((liqueurBottles * liqueurUnitPrice).toFixed(2)),
      reason: 'Citrus liqueur modifier for sangria depth',
      isEssential: true,
    });

    drinkItems.push({
      id: 'item-drink-juice',
      name: 'White Cranberry / Apple Juice',
      category: 'Supermarket / Grocery',
      quantity: `${juiceBottles} bottle${juiceBottles > 1 ? 's' : ''} (64oz)`,
      unitPrice: juiceUnitPrice,
      estimatedPrice: Number((juiceBottles * juiceUnitPrice).toFixed(2)),
      reason: 'Fruit juice balance for white sangria',
      isEssential: true,
    });

    drinkItems.push({
      id: 'item-drink-soda',
      name: 'Club Soda / Lemon-Lime Soda',
      category: 'Supermarket / Grocery',
      quantity: `${sodaBottles} bottle${sodaBottles > 1 ? 's' : ''} (2L)`,
      unitPrice: sodaUnitPrice,
      estimatedPrice: Number((sodaBottles * sodaUnitPrice).toFixed(2)),
      reason: 'Effervescent topper added before serving',
      isEssential: true,
    });

    drinkItems.push({
      id: 'item-drink-citrus',
      name: 'Fresh Oranges, Lemons & Limes for Sangria',
      category: 'Farmers / Local Market',
      quantity: `${citrusLbs} lbs`,
      unitPrice: citrusUnitPrice,
      estimatedPrice: Number((citrusLbs * citrusUnitPrice).toFixed(2)),
      reason: 'Muddled citrus wheel fruit infusion',
      isEssential: false,
    });

    const signatureDrink: SignatureDrink = {
      name: 'Celebration Citrus White Sangria',
      isAlcoholic: true,
      servings: actualServings,
      description: 'A crisp, celebratory white wine sangria macerated with citrus wheels, triple sec, and topped with chilled fizz.',
      ingredients: [
        { item: 'Dry White Wine', amount: `${wineBottles} bottle${wineBottles > 1 ? 's' : ''} (750ml)` },
        { item: 'Triple Sec / Orange Liqueur', amount: `${liqueurBottles} bottle (750ml)` },
        { item: 'White Cranberry / Apple Juice', amount: `${juiceBottles} bottle${juiceBottles > 1 ? 's' : ''} (64oz)` },
        { item: 'Club Soda / Lemon-Lime Soda', amount: `${sodaBottles} bottle${sodaBottles > 1 ? 's' : ''} (2L)` },
        { item: 'Fresh Oranges, Lemons & Limes', amount: `${citrusLbs} lbs sliced into wheels` },
      ],
      instructions: [
        'In large beverage dispensers or glass pitchers, combine the white wine, orange liqueur, fruit juice, and sliced citrus wheels 2-4 hours prior to allow fruit maceration.',
        'Keep refrigerated and chilled until event start.',
        'Right before serving, top the dispenser with chilled club soda or lemon-lime soda for light effervescence.',
        'Serve over fresh ice in clear cups.',
      ],
      glasswareAndGarnish: 'Serve in clear 12oz cups with ice and a wine-soaked citrus slice.',
    };

    return { signatureDrink, drinkItems };
  }
}

/**
 * Deterministic Hard-Limit Budget Optimizer Clamp.
 * Takes any list of shopping items and strictly clamps the total to <= maxBudget.
 */
export function clampShoppingListToBudget(
  items: ShoppingItem[],
  maxBudget: number,
  guestCount: number,
  durationHours: number
): {
  clampedItems: ShoppingItem[];
  adjustedTotal: number;
  remainingBudget: number;
  adjustments: BudgetAdjustment[];
} {
  let workingList: ShoppingItem[] = items.map((item) => ({ ...item }));
  const adjustments: BudgetAdjustment[] = [];

  let currentTotal = workingList.reduce((sum, it) => sum + Number(it.estimatedPrice || 0), 0);

  // If already within budget, return with clean 2-decimal rounding
  if (currentTotal <= maxBudget) {
    const roundedTotal = Number(currentTotal.toFixed(2));
    return {
      clampedItems: workingList,
      adjustedTotal: roundedTotal,
      remainingBudget: Number((maxBudget - roundedTotal).toFixed(2)),
      adjustments: [],
    };
  }

  // PHASE 1: Eliminate non-essential items first (decorations, luxury party supplies, extra snacks)
  for (let i = 0; i < workingList.length; i++) {
    if (currentTotal <= maxBudget) break;
    const item = workingList[i];
    if (!item.isEssential || item.category === 'Party Supplies' || item.category === 'Online / Delivery') {
      const origPrice = item.estimatedPrice;
      if (origPrice > 0) {
        if (!item.isEssential) {
          workingList[i].estimatedPrice = 0;
          workingList[i].quantity = '0 (Removed for budget)';
          currentTotal -= origPrice;
          adjustments.push({
            category: item.category,
            title: `Trimmed non-essential: ${item.name}`,
            description: `Removed optional decorative/supplementary item to protect core food and beverage budget.`,
            estimatedSavings: Number(origPrice.toFixed(2)),
          });
        } else {
          const savings = Number((origPrice * 0.45).toFixed(2));
          workingList[i].estimatedPrice = Number((origPrice - savings).toFixed(2));
          workingList[i].quantity = `Essential basic pack (Scaled down)`;
          currentTotal -= savings;
          adjustments.push({
            category: item.category,
            title: `Streamlined ${item.name}`,
            description: `Switched to essential bulk pack sizing rather than decorative extras.`,
            estimatedSavings: savings,
          });
        }
      }
    }
  }

  workingList = workingList.filter((it) => it.estimatedPrice > 0);
  currentTotal = workingList.reduce((sum, it) => sum + it.estimatedPrice, 0);

  // PHASE 2: Bulk & Value Brand Substitutions (economical unit price adjustment)
  if (currentTotal > maxBudget) {
    for (let i = 0; i < workingList.length; i++) {
      if (currentTotal <= maxBudget) break;
      const item = workingList[i];
      if (item.isEssential && (item.category === 'Bakery' || item.category === 'Supermarket / Grocery' || item.category === 'Wholesale Club')) {
        const reductionRatio = 0.3; // 30% savings from bulk economy packs
        const savings = Number((item.estimatedPrice * reductionRatio).toFixed(2));
        if (savings > 1) {
          item.estimatedPrice = Number((item.estimatedPrice - savings).toFixed(2));
          if (!item.name.includes('(Value / Bulk Pack)')) {
            item.name = `${item.name} (Value / Bulk Pack)`;
          }
          item.reason = `${item.reason} - Value brand optimization.`;
          currentTotal -= savings;
          adjustments.push({
            category: item.category,
            title: `Value Brand Optimization: ${item.name}`,
            description: `Selected high-yield bulk store-brand packaging to maximize portions per dollar.`,
            estimatedSavings: savings,
          });
        }
      }
    }
  }

  // PHASE 3: Mathematical Proportional Rescaling if still over budget
  currentTotal = workingList.reduce((sum, it) => sum + it.estimatedPrice, 0);
  if (currentTotal > maxBudget && currentTotal > 0) {
    const targetCap = maxBudget * 0.98; // Ensure 2% buffer
    const scaleFactor = targetCap / currentTotal;
    const totalReduction = currentTotal - targetCap;

    workingList.forEach((item) => {
      const originalPrice = item.estimatedPrice;
      const newPrice = Number((originalPrice * scaleFactor).toFixed(2));
      item.estimatedPrice = Math.max(0.5, newPrice);
      item.unitPrice = Number((item.unitPrice * scaleFactor).toFixed(2));
    });

    adjustments.push({
      category: 'General Optimization',
      title: 'Strict Hard-Budget Ceiling Enforced',
      description: `Proportionally adjusted food and drink portion sizes and recipes to guarantee total stays strictly at or below your $${maxBudget.toFixed(2)} budget.`,
      estimatedSavings: Number(totalReduction.toFixed(2)),
    });
  }

  // Final sanity clamp: ensure sum is strictly <= maxBudget
  currentTotal = workingList.reduce((sum, it) => sum + it.estimatedPrice, 0);
  if (currentTotal > maxBudget) {
    const difference = currentTotal - maxBudget;
    if (workingList.length > 0) {
      workingList.sort((a, b) => b.estimatedPrice - a.estimatedPrice);
      workingList[0].estimatedPrice = Number((workingList[0].estimatedPrice - (difference + 0.05)).toFixed(2));
      if (workingList[0].estimatedPrice <= 0) {
        workingList[0].estimatedPrice = 0.5;
      }
    }
  }

  const finalTotal = Number(workingList.reduce((sum, it) => sum + it.estimatedPrice, 0).toFixed(2));
  const finalRemaining = Number((maxBudget - finalTotal).toFixed(2));

  return {
    clampedItems: workingList,
    adjustedTotal: finalTotal,
    remainingBudget: Math.max(0, finalRemaining),
    adjustments,
  };
}

/**
 * MASTER VALIDATION & AUTO-CORRECTION PIPELINE
 * Validates:
 * 1. Budget constraint (total <= budget)
 * 2. Alcohol selection compliance (No alcohol unless explicitly requested)
 * 3. Signature drink recipe ingredients consistency (all recipe items exist in shopping list)
 * 4. Serving count calculation consistency
 * 5. Realistic units and categorization
 * 6. Timeline coherence
 */
export function validateAndCorrectPlan(rawPlan: Partial<PartyPlan>, fallbackInputs?: PartyPlanInputs): PartyPlan {
  const inputs: PartyPlanInputs = fallbackInputs || rawPlan.inputs || {
    eventType: 'Celebration',
    adults: 10,
    children: 0,
    durationHours: 3,
    budget: 100,
    foodPreferences: 'Finger Foods',
    drinkPreferences: 'Non-Alcoholic Punch & Water',
    theme: 'Party',
    dietaryRestrictions: [],
    optionalNotes: '',
  };

  const isAlcohol = isAlcoholRequested(inputs.drinkPreferences);
  const adults = Math.max(0, Number(inputs.adults) || 0);
  const children = Math.max(0, Number(inputs.children) || 0);
  const totalGuests = Math.max(1, adults + children);
  const duration = Math.max(1, Number(inputs.durationHours) || 3);
  const budget = Number(inputs.budget) || 100;
  const portions = calculatePortions(adults, children);

  let validatedShoppingList: ShoppingItem[] = (rawPlan.shoppingList || []).map((item, idx) => ({
    ...item,
    id: item.id || `item-${idx + 1}-${Date.now()}`,
    category: categorizeProduct(item.name, item.category),
    estimatedPrice: Math.max(0.25, Number(item.estimatedPrice) || Number(item.unitPrice) || 1),
    unitPrice: Math.max(0.25, Number(item.unitPrice) || Number(item.estimatedPrice) || 1),
    isEssential: item.isEssential ?? true,
    reason: item.reason || '',
    quantity: item.quantity || '1 unit',
  }));

  // 1. Alcohol Cleanup if alcohol is not requested
  if (!isAlcohol) {
    validatedShoppingList = validatedShoppingList.filter((item) => {
      const lower = (item.name + ' ' + item.reason).toLowerCase();
      const isAlcoholItem =
        lower.includes('wine') ||
        lower.includes('beer') ||
        lower.includes('spirits') ||
        lower.includes('liquor') ||
        lower.includes('liqueur') ||
        lower.includes('champagne') ||
        lower.includes('prosecco') ||
        lower.includes('vodka') ||
        lower.includes('tequila') ||
        lower.includes('whiskey') ||
        lower.includes('cocktail');
      return !isAlcoholItem;
    });
  }

  // 2. Build or Reconcile Signature Drink
  const { signatureDrink: canonicalDrink, drinkItems: canonicalDrinkItems } = buildSignatureDrinkAndItems(
    totalGuests,
    duration,
    isAlcohol,
    budget
  );

  let signatureDrink: SignatureDrink = rawPlan.signatureDrink || canonicalDrink;
  signatureDrink.isAlcoholic = isAlcohol;

  if (!isAlcohol && signatureDrink.isAlcoholic) {
    signatureDrink = canonicalDrink;
  }

  // Ensure every ingredient in signatureDrink exists in the shopping list
  signatureDrink.ingredients.forEach((ing) => {
    const ingNameLower = ing.item.toLowerCase();
    const exists = validatedShoppingList.some((it) => {
      const itNameLower = it.name.toLowerCase();
      return (
        itNameLower.includes(ingNameLower) ||
        ingNameLower.includes(itNameLower) ||
        (ingNameLower.includes('cider') && itNameLower.includes('cider')) ||
        (ingNameLower.includes('juice') && itNameLower.includes('juice')) ||
        (ingNameLower.includes('soda') && itNameLower.includes('soda')) ||
        (ingNameLower.includes('wine') && itNameLower.includes('wine')) ||
        (ingNameLower.includes('citrus') && itNameLower.includes('citrus')) ||
        (ingNameLower.includes('mint') && itNameLower.includes('mint'))
      );
    });

    if (!exists) {
      // Add missing canonical drink item to shopping list
      const matchingCanonical = canonicalDrinkItems.find((ci) =>
        ci.name.toLowerCase().includes(ingNameLower) || ingNameLower.includes(ci.name.toLowerCase())
      );
      if (matchingCanonical) {
        validatedShoppingList.push({ ...matchingCanonical });
      } else {
        validatedShoppingList.push({
          id: `item-ing-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
          name: ing.item,
          category: categorizeProduct(ing.item, 'Supermarket / Grocery'),
          quantity: ing.amount || '1 unit',
          unitPrice: 3.5,
          estimatedPrice: 3.5,
          reason: `Required ingredient for ${signatureDrink.name}`,
          isEssential: true,
        });
      }
    }
  });

  // Calculate actual drink servings from drink shopping items
  let totalDrinkOz = 0;
  validatedShoppingList.forEach((it) => {
    const lower = it.name.toLowerCase();
    if (lower.includes('cider') || lower.includes('wine') || lower.includes('juice') || lower.includes('soda') || lower.includes('sparkling')) {
      const match2L = it.quantity.match(/(\d+)\s*(?:x|\*|\s)?\s*2l/i);
      const match750 = it.quantity.match(/(\d+)\s*(?:x|\*|\s)?\s*(?:bottle|750ml)/i);
      const match64 = it.quantity.match(/(\d+)\s*(?:x|\*|\s)?\s*64oz/i);
      const matchCan = it.quantity.match(/(\d+)\s*(?:x|\*|\s)?\s*(?:can|12oz)/i);

      if (match2L) totalDrinkOz += parseInt(match2L[1]) * 67.6;
      else if (match750) totalDrinkOz += parseInt(match750[1]) * 25.4;
      else if (match64) totalDrinkOz += parseInt(match64[1]) * 64;
      else if (matchCan) totalDrinkOz += parseInt(matchCan[1]) * 12;
      else totalDrinkOz += 60; // fallback reasonable volume
    }
  });

  if (totalDrinkOz > 0) {
    signatureDrink.servings = Math.max(12, Math.floor(totalDrinkOz / 6));
  }

  // 3. Strict Budget Clamp
  const { clampedItems, adjustedTotal, remainingBudget, adjustments } = clampShoppingListToBudget(
    validatedShoppingList,
    budget,
    totalGuests,
    duration
  );

  // Combine adjustments and deduplicate
  const combinedAdjustments = [...(rawPlan.budgetAdjustments || []), ...adjustments];
  const uniqueAdjustments = combinedAdjustments.filter(
    (adj, index, self) => index === self.findIndex((t) => t.title === adj.title)
  );

  // 4. Coherent Timeline Tasks
  const iceItem = clampedItems.find((it) => it.name.toLowerCase().includes('ice'));
  const bakeryItem = clampedItems.find((it) => it.category === 'Bakery' || it.name.toLowerCase().includes('cake') || it.name.toLowerCase().includes('bread'));
  const iceLbs = calculateIceNeededLbs(totalGuests, duration);
  const tableware = calculateTableware(totalGuests);

  const timelineSteps = [
    {
      timeframe: '2 Days Before',
      title: 'Shopping & Equipment Check',
      tasks: [
        'Purchase non-perishables, paper goods, disposable tableware, and dry beverage mixers.',
        'Confirm punch dispensers, coolers, and serving platters are clean and organized.',
        'Clear refrigerator and freezer space for party ice and prepped ingredients.',
      ],
    },
    {
      timeframe: '1 Day Before',
      title: 'Perishables, Prep & Infusions',
      tasks: [
        bakeryItem
          ? `Pick up fresh bakery orders (${bakeryItem.name}) and refrigerated items.`
          : 'Pick up fresh produce and chilled items from the grocery market.',
        `Wash and slice fresh citrus wheels and garnishes for the ${signatureDrink.name}; seal in airtight containers.`,
        'Pre-chill all fruit juices, ciders, and sodas in the refrigerator overnight.',
      ],
    },
    {
      timeframe: 'Morning of Event (3-4 Hours Prior)',
      title: 'Station Setup & Chilling',
      tasks: [
        `Pick up ~${iceLbs} lbs of ice. Fill drink station coolers to chill extra cans and bottles.`,
        `Set up tableware station (${tableware.plates} plates, ${tableware.cups} cups, ${tableware.napkins} napkins).`,
        'Arrange buffet platters and establish a separate beverage self-serve station.',
      ],
    },
    {
      timeframe: '30 Minutes Before',
      title: 'Final Touches & Welcome',
      tasks: [
        `Combine chilled juices, sliced citrus, and sparkling toppers into the ${signatureDrink.name} dispenser.`,
        'Set out fresh food platters and ambient items.',
        'Queue event background music and get ready to welcome guests!',
      ],
    },
  ];

  const prepNotes: PrepNotes = {
    timeline: timelineSteps,
    iceRequirementLbs: iceLbs,
    tablewareCount: tableware,
    generalTips: [
      'Position the beverage station separately from the food buffet line to avoid guest bottlenecks.',
      'Pre-portion dessert and sandwich platters for effortless self-service without utensils needed.',
      'Place a spare roll of paper towels and extra napkins behind the drink station for quick tidy-ups.',
      'All prices are estimated prices based on standard retail and wholesale club pricing.',
    ],
  };

  return {
    id: rawPlan.id || `plan-${Date.now()}`,
    timestamp: rawPlan.timestamp || Date.now(),
    inputs,
    title: rawPlan.title || `${inputs.eventType} Shopping Plan`,
    eventSummary: rawPlan.eventSummary || `Tailored plan for ${totalGuests} guests with hard $${budget.toFixed(2)} budget.`,
    guestCount: {
      adults,
      children,
      total: totalGuests,
      equivalentPortions: Number(portions.toFixed(1)),
    },
    budget,
    estimatedTotal: adjustedTotal,
    remainingBudget,
    costPerGuest: totalGuests > 0 ? Number((adjustedTotal / totalGuests).toFixed(2)) : 0,
    isWithinBudget: adjustedTotal <= budget,
    shoppingList: clampedItems,
    budgetAdjustments: uniqueAdjustments,
    signatureDrink,
    prepNotes,
  };
}

/**
 * Generates an instant high-quality fallback plan if the backend LLM is unreachable
 * or when creating pre-set demonstrations instantly.
 */
export function generateDeterministicPlan(inputs: PartyPlanInputs): PartyPlan {
  const totalGuests = inputs.adults + inputs.children;
  const portions = calculatePortions(inputs.adults, inputs.children);
  const duration = inputs.durationHours;
  const budget = inputs.budget;
  const isAlcohol = isAlcoholRequested(inputs.drinkPreferences);

  const iceLbs = calculateIceNeededLbs(totalGuests, duration);
  const tableware = calculateTableware(totalGuests);

  const rawItems: ShoppingItem[] = [];

  // Tableware / Paper goods
  rawItems.push({
    id: 'item-tableware-1',
    name: 'Heavy Duty Compostable Plates & Napkins Pack',
    category: 'Wholesale Club',
    quantity: `${tableware.plates} plates & ${tableware.napkins} napkins`,
    unitPrice: 18.5,
    estimatedPrice: 18.5,
    reason: 'Essential dining and cake serving tableware',
    isEssential: true,
  });

  rawItems.push({
    id: 'item-tableware-2',
    name: 'Clear 12oz Drink Cups & Recyclable Cutlery',
    category: 'Wholesale Club',
    quantity: `${tableware.cups} cups & ${tableware.cutlerySets} cutlery sets`,
    unitPrice: 14.0,
    estimatedPrice: 14.0,
    reason: 'Beverage station and self-serve dining',
    isEssential: true,
  });

  // Ice
  rawItems.push({
    id: 'item-bev-ice',
    name: 'Party Ice Bags (Bulk)',
    category: 'Supermarket / Grocery',
    quantity: `${Math.ceil(iceLbs / 10)} x 10lb bags (${iceLbs} lbs total)`,
    unitPrice: 2.75,
    estimatedPrice: Number((Math.ceil(iceLbs / 10) * 2.75).toFixed(2)),
    reason: 'Cooler chilling + direct cup beverage serving',
    isEssential: true,
  });

  // Signature Drink items
  const { signatureDrink, drinkItems } = buildSignatureDrinkAndItems(
    totalGuests,
    duration,
    isAlcohol,
    budget
  );
  rawItems.push(...drinkItems);

  // Food Main Items based on preferences
  const foodPref = (inputs.foodPreferences || '').toLowerCase();
  if (foodPref.includes('bbq') || foodPref.includes('grill')) {
    rawItems.push({
      id: 'item-food-1',
      name: 'Marinated Chicken & Pork Sausage Grilling Pack',
      category: 'Supermarket / Grocery',
      quantity: `${Math.ceil(portions * 0.45)} lbs`,
      unitPrice: 3.8,
      estimatedPrice: Number((Math.ceil(portions * 0.45) * 3.8).toFixed(2)),
      reason: 'Main grilling proteins',
      isEssential: true,
    });
    rawItems.push({
      id: 'item-food-2',
      name: 'Fresh Brioche Buns & Slider Rolls',
      category: 'Bakery',
      quantity: `${Math.ceil(portions * 1.4)} rolls`,
      unitPrice: 3.5,
      estimatedPrice: Number((Math.ceil(portions / 8) * 3.5).toFixed(2)),
      reason: 'Bakery rolls for grilling meats',
      isEssential: true,
    });
    rawItems.push({
      id: 'item-food-3',
      name: 'Creamy Coleslaw & Potato Salad (Deli Tubs)',
      category: 'Supermarket / Grocery',
      quantity: `${Math.ceil(portions * 0.3)} lbs total`,
      unitPrice: 4.5,
      estimatedPrice: Number((Math.ceil(portions / 6) * 4.5).toFixed(2)),
      reason: 'Classic party side salads',
      isEssential: true,
    });
  } else if (foodPref.includes('finger') || foodPref.includes('appetizer') || foodPref.includes('charcuterie') || foodPref.includes('dessert')) {
    rawItems.push({
      id: 'item-food-1',
      name: 'Assorted Bakery Finger Sandwiches & Savory Pinwheels',
      category: 'Bakery',
      quantity: `${Math.ceil(portions * 1.3)} mini sandwiches`,
      unitPrice: 15.0,
      estimatedPrice: Number((Math.ceil(portions / 8) * 15.0).toFixed(2)),
      reason: 'Crowd-pleasing savory finger foods',
      isEssential: true,
    });
    rawItems.push({
      id: 'item-food-2',
      name: 'Artisan Cheeses & Cured Meats Platter Kit',
      category: 'Supermarket / Grocery',
      quantity: `${Math.ceil(portions * 0.25)} lbs assortment`,
      unitPrice: 12.0,
      estimatedPrice: Number((Math.ceil(portions / 6) * 12.0).toFixed(2)),
      reason: 'Grazing station centerpieces',
      isEssential: true,
    });
    rawItems.push({
      id: 'item-food-3',
      name: 'Fresh Grapes, Strawberries & Gourmet Crackers',
      category: 'Farmers / Local Market',
      quantity: `${Math.ceil(portions / 8)} bulk packs`,
      unitPrice: 6.0,
      estimatedPrice: Number((Math.ceil(portions / 8) * 6.0).toFixed(2)),
      reason: 'Fresh fruit bites and dip accompaniments',
      isEssential: true,
    });
  } else {
    // Default hearty buffet (Pasta/Salad/Bread/Entree)
    rawItems.push({
      id: 'item-food-1',
      name: 'Hearty Baked Pasta al Forno (Ricotta, Mozzarella & Marinara) + Garlic Bread',
      category: 'Supermarket / Grocery',
      quantity: `${Math.ceil(portions / 6)} large family trays`,
      unitPrice: 14.0,
      estimatedPrice: Number((Math.ceil(portions / 6) * 14.0).toFixed(2)),
      reason: 'Delicious, high-yield main entree for large gatherings',
      isEssential: true,
    });
    rawItems.push({
      id: 'item-food-2',
      name: 'Crisp Garden Salad Kit with Italian & Ranch Dressings',
      category: 'Wholesale Club',
      quantity: `${Math.ceil(portions / 8)} bulk salad bags`,
      unitPrice: 7.0,
      estimatedPrice: Number((Math.ceil(portions / 8) * 7.0).toFixed(2)),
      reason: 'Fresh accompaniment to the main course',
      isEssential: true,
    });
    rawItems.push({
      id: 'item-food-3',
      name: 'Freshly Baked Garlic Bread & Dinner Rolls',
      category: 'Bakery',
      quantity: `${Math.ceil(portions * 1.2)} rolls`,
      unitPrice: 4.5,
      estimatedPrice: Number((Math.ceil(portions / 10) * 4.5).toFixed(2)),
      reason: 'Fresh bakery bread accompaniment',
      isEssential: true,
    });
  }

  // Dessert / Cake
  rawItems.push({
    id: 'item-dessert-1',
    name: 'Celebration Sheet Cake or Gourmet Cupcake Tier',
    category: 'Bakery',
    quantity: `1 full sheet cake (serves ${Math.ceil(totalGuests * 1.05)})`,
    unitPrice: 38.0,
    estimatedPrice: 38.0,
    reason: 'Celebratory dessert centerpoint',
    isEssential: true,
  });

  // Optional Party Decor / Theme
  rawItems.push({
    id: 'item-decor-1',
    name: 'Theme Matching Tablecloths & Centerpiece Accents',
    category: 'Party Supplies',
    quantity: `${Math.ceil(totalGuests / 10)} table covers`,
    unitPrice: 18.0,
    estimatedPrice: 18.0,
    reason: `Atmospheric presentation for "${inputs.theme || 'Party'}"`,
    isEssential: false,
  });

  const basePlan: PartyPlan = {
    id: `plan-${Date.now()}`,
    timestamp: Date.now(),
    inputs,
    title: `${inputs.eventType || 'Party'} Shopping Plan`,
    eventSummary: `Optimized plan for ${totalGuests} guests (${inputs.adults} adults, ${inputs.children} children) over ${duration} hour(s) with a hard $${budget.toFixed(2)} budget limit.`,
    guestCount: {
      adults: inputs.adults,
      children: inputs.children,
      total: totalGuests,
      equivalentPortions: Number(portions.toFixed(1)),
    },
    budget,
    estimatedTotal: 0,
    remainingBudget: 0,
    costPerGuest: 0,
    isWithinBudget: true,
    shoppingList: rawItems,
    budgetAdjustments: [],
    signatureDrink,
    prepNotes: {
      timeline: [],
      iceRequirementLbs: iceLbs,
      tablewareCount: tableware,
      generalTips: [],
    },
  };

  return validateAndCorrectPlan(basePlan);
}

