import express, { Request, Response } from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import {
  clampShoppingListToBudget,
  generateDeterministicPlan,
  calculatePortions,
  calculateIceNeededLbs,
  calculateTableware,
  validateAndCorrectPlan,
  isAlcoholRequested,
} from "./src/utils/calculator.js";
import { PartyPlan, PartyPlanInputs, ShoppingItem } from "./src/types.js";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// API health check
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Lazy Gemini client initialization
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not set. Deterministic fallback planner will be used.");
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Helper for delay
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Robust schema for party planning
const planSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    eventSummary: { type: Type.STRING },
    shoppingList: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          name: { type: Type.STRING },
          category: {
            type: Type.STRING,
            enum: [
              "Supermarket / Grocery",
              "Wholesale Club",
              "Bakery",
              "Farmers / Local Market",
              "Party Supplies",
              "Beverage Store",
              "Online / Delivery",
            ],
          },
          quantity: { type: Type.STRING },
          unitPrice: { type: Type.NUMBER },
          estimatedPrice: { type: Type.NUMBER },
          reason: { type: Type.STRING },
          isEssential: { type: Type.BOOLEAN },
        },
        required: ["name", "category", "quantity", "estimatedPrice", "reason", "isEssential"],
      },
    },
    budgetAdjustments: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          estimatedSavings: { type: Type.NUMBER },
        },
        required: ["category", "title", "description", "estimatedSavings"],
      },
    },
    signatureDrink: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        isAlcoholic: { type: Type.BOOLEAN },
        servings: { type: Type.INTEGER },
        description: { type: Type.STRING },
        ingredients: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              item: { type: Type.STRING },
              amount: { type: Type.STRING },
              notes: { type: Type.STRING },
            },
            required: ["item", "amount"],
          },
        },
        instructions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        glasswareAndGarnish: { type: Type.STRING },
      },
      required: ["name", "isAlcoholic", "servings", "description", "ingredients", "instructions", "glasswareAndGarnish"],
    },
    prepNotes: {
      type: Type.OBJECT,
      properties: {
        timeline: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              timeframe: { type: Type.STRING },
              title: { type: Type.STRING },
              tasks: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ["timeframe", "title", "tasks"],
          },
        },
        iceRequirementLbs: { type: Type.NUMBER },
        tablewareCount: {
          type: Type.OBJECT,
          properties: {
            plates: { type: Type.INTEGER },
            cups: { type: Type.INTEGER },
            napkins: { type: Type.INTEGER },
            cutlerySets: { type: Type.INTEGER },
          },
          required: ["plates", "cups", "napkins", "cutlerySets"],
        },
        generalTips: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: ["timeline", "iceRequirementLbs", "tablewareCount", "generalTips"],
    },
  },
  required: ["title", "eventSummary", "shoppingList", "budgetAdjustments", "signatureDrink", "prepNotes"],
};

async function generatePlanWithResilience(ai: GoogleGenAI, prompt: string): Promise<any> {
  // Use currently available and supported models from @google/genai SDK
  const modelsToTry = ["gemini-3.7-flash", "gemini-flash-latest", "gemini-3.1-flash-lite"];

  for (const model of modelsToTry) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction: `You are the Party Planner Shopping Agent. You output strictly structured JSON adhering to the specified schema. You always respect the budget as a hard ceiling. All prices must be realistic numbers.`,
            responseMimeType: "application/json",
            responseSchema: planSchema,
          },
        });

        const rawText = response.text?.trim();
        if (rawText) {
          const parsed = JSON.parse(rawText);
          if (parsed && parsed.shoppingList && Array.isArray(parsed.shoppingList)) {
            return parsed;
          }
        }
      } catch (err: any) {
        const errMsg = err?.message || String(err);
        
        // If 404 (model not found) or 503 (temporarily unavailable), immediately skip to next model
        if (errMsg.includes("404") || errMsg.includes("503") || errMsg.includes("UNAVAILABLE") || errMsg.includes("not found")) {
          break;
        }

        if (attempt < 2) {
          await wait(500 * attempt);
        }
      }
    }
  }

  throw new Error("Switching to validated deterministic planner.");
}

// POST /api/plan
app.post("/api/plan", async (req: Request, res: Response) => {
  const inputs: PartyPlanInputs = req.body;

  // Basic validation
  if (!inputs || typeof inputs.budget !== "number" || inputs.budget <= 0) {
    res.status(400).json({ error: "A valid positive budget is required." });
    return;
  }

  const adults = Math.max(0, Number(inputs.adults) || 0);
  const children = Math.max(0, Number(inputs.children) || 0);
  const totalGuests = Math.max(1, adults + children);
  const duration = Math.max(1, Number(inputs.durationHours) || 3);
  const budget = Number(inputs.budget);

  const sanitizedInputs: PartyPlanInputs = {
    eventType: inputs.eventType || "Party",
    adults,
    children,
    durationHours: duration,
    budget,
    foodPreferences: inputs.foodPreferences || "Hearty Finger Foods & Buffet",
    drinkPreferences: inputs.drinkPreferences || "Mocktails, Sodas & Water",
    theme: inputs.theme || "Celebration",
    dietaryRestrictions: Array.isArray(inputs.dietaryRestrictions) ? inputs.dietaryRestrictions : [],
    optionalNotes: inputs.optionalNotes ? String(inputs.optionalNotes).trim() : "",
  };

  const isAlcoholSelected = isAlcoholRequested(sanitizedInputs.drinkPreferences);

  const portions = calculatePortions(adults, children);
  const iceLbs = calculateIceNeededLbs(totalGuests, duration);
  const tableware = calculateTableware(totalGuests);

  const ai = getGeminiClient();

  if (!ai) {
    // Return validated deterministic plan if Gemini is unconfigured
    const deterministicPlan = generateDeterministicPlan(sanitizedInputs);
    res.json(deterministicPlan);
    return;
  }

  try {
    const prompt = `You are an expert event planner, professional caterer, and master grocery shopper.
Generate a comprehensive, hyper-realistic, and practical party shopping plan and shopping list.

STRICT MANDATORY CONSTRAINTS:
1. HARD BUDGET LIMIT: The user's total budget is EXACTLY $${budget.toFixed(2)}. The sum of all items in the shopping list MUST NOT exceed $${budget.toFixed(2)}.
2. NUMBER OF GUESTS: ${adults} Adults, ${children} Children (Total: ${totalGuests} guests, Portion Equivalent: ${portions.toFixed(1)}).
3. EVENT: ${sanitizedInputs.eventType} (Duration: ${duration} hours).
4. FOOD PREFERENCE: ${sanitizedInputs.foodPreferences}.
5. DRINK PREFERENCE: ${sanitizedInputs.drinkPreferences}.
6. THEME/STYLE: ${sanitizedInputs.theme}.
7. DIETARY RESTRICTIONS: ${sanitizedInputs.dietaryRestrictions.length ? sanitizedInputs.dietaryRestrictions.join(", ") : "None"}.
8. OPTIONAL USER NOTES: ${sanitizedInputs.optionalNotes || "None provided"}.
9. ALCOHOL RULE: ${isAlcoholSelected ? "Alcohol is permitted as requested." : "STRICT NON-ALCOHOLIC RULE: DO NOT INCLUDE ANY ALCOHOLIC BEVERAGES OR SPIRITS (User requested non-alcoholic)."}
10. BUDGET OPTIMIZATION & COMPROMISES: If the budget is tight, prioritize essential high-yield filling foods and remove luxury items or single-serve packages.
11. STORE CATEGORIES: Assign each item to one of:
- "Supermarket / Grocery"
- "Wholesale Club"
- "Bakery"
- "Farmers / Local Market"
- "Party Supplies"
- "Beverage Store"
- "Online / Delivery"

Ensure realistic unit prices and reasonable quantity math for ${totalGuests} guests for ${duration} hours. Include estimated ice (${iceLbs} lbs) and tableware (${tableware.plates} plates, ${tableware.cups} cups, ${tableware.napkins} napkins).`;

    const parsed = await generatePlanWithResilience(ai, prompt);

    // Pass through full 14-point validation engine (alcohol sanitization, signature drink math & shopping list synchronization, budget clamping, categorization)
    const finalPlan = validateAndCorrectPlan(parsed, sanitizedInputs);

    res.json(finalPlan);
  } catch (error) {
    console.error("Gemini API Error or parsing error:", error);
    // Fallback gracefully to deterministic mathematical planner
    const fallbackPlan = generateDeterministicPlan(sanitizedInputs);
    res.json(fallbackPlan);
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Party Planner Shopping Agent running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
