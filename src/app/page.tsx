"use client";

import { useState } from "react";

interface Ingredient {
  item: string;
  amount: string;
  optional: boolean;
}

interface Recipe {
  title: string;
  ingredients: Ingredient[];
  instructions: string[];
  nutrition: { calories: number; protein: string; carbs: string; fat: string; fiber: string };
  prepTime: number;
  cookTime: number;
  servings: number;
  tips: string;
}

const DIET_OPTIONS = [
  { value: "regular", label: "Regular" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "vegan", label: "Vegan" },
  { value: "keto", label: "Keto" },
  { value: "mediterranean", label: "Mediterranean" },
  { value: "glutenfree", label: "Gluten-Free" },
];

export default function Home() {
  const [ingredientInput, setIngredientInput] = useState("");
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [dietType, setDietType] = useState("regular");
  const [prepTime, setPrepTime] = useState("");
  const [servings, setServings] = useState("4");
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [recipeId, setRecipeId] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const addIngredient = () => {
    const trimmed = ingredientInput.trim();
    if (trimmed && !ingredients.includes(trimmed)) {
      setIngredients([...ingredients, trimmed]);
      setIngredientInput("");
    }
  };

  const removeIngredient = (idx: number) => {
    setIngredients(ingredients.filter((_, i) => i !== idx));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addIngredient();
    }
  };

  const handleGenerate = async () => {
    if (ingredients.length === 0) {
      setError("Please add at least one ingredient");
      return;
    }
    setLoading(true);
    setError("");
    setRecipe(null);
    setSaved(false);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ingredients,
          dietType,
          prepTime: prepTime ? parseInt(prepTime) : null,
          servings: servings ? parseInt(servings) : null,
        }),
      });
      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        setRecipe(data.recipe);
        setRecipeId(data.id);
      }
    } catch {
      setError("Failed to generate recipe. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!recipeId) return;
    try {
      await fetch("/api/save", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: recipeId, isSaved: !saved }),
      });
      setSaved(!saved);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="min-h-screen">
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/20 via-lime-600/10 to-green-600/20" />
        <div className="relative max-w-6xl mx-auto px-4 py-16 sm:py-24 text-center">
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight bg-gradient-to-r from-emerald-400 via-lime-400 to-green-400 bg-clip-text text-transparent">
            AI Recipe Generator
          </h1>
          <p className="mt-4 text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto">
            Enter ingredients you have, and let AI create a delicious recipe for you instantly.
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 -mt-8 pb-20">
        {/* Generator Form */}
        <div className="bg-gray-900/80 backdrop-blur-xl border border-gray-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
          <div className="grid gap-5">
            {/* Ingredients Input */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Your Ingredients *
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={ingredientInput}
                  onChange={(e) => setIngredientInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type an ingredient and press Enter..."
                  className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-gray-100 placeholder-gray-500 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition"
                />
                <button
                  onClick={addIngredient}
                  className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-xl transition"
                >
                  Add
                </button>
              </div>
              {ingredients.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {ingredients.map((ing, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg text-sm"
                    >
                      {ing}
                      <button
                        onClick={() => removeIngredient(i)}
                        className="text-emerald-600 hover:text-emerald-300 ml-1"
                      >
                        &times;
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Diet, Time, Servings Row */}
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Diet Type
                </label>
                <select
                  value={dietType}
                  onChange={(e) => setDietType(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-gray-100 focus:ring-2 focus:ring-emerald-500 outline-none transition"
                >
                  {DIET_OPTIONS.map((d) => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Max Time (min)
                </label>
                <input
                  type="number"
                  value={prepTime}
                  onChange={(e) => setPrepTime(e.target.value)}
                  placeholder="Any"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-gray-100 placeholder-gray-500 focus:ring-2 focus:ring-emerald-500 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Servings
                </label>
                <input
                  type="number"
                  value={servings}
                  onChange={(e) => setServings(e.target.value)}
                  min="1"
                  max="20"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-gray-100 focus:ring-2 focus:ring-emerald-500 outline-none transition"
                />
              </div>
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={loading || ingredients.length === 0}
              className="w-full py-4 bg-gradient-to-r from-emerald-600 to-lime-600 hover:from-emerald-500 hover:to-lime-500 text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-500/25"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Cooking up your recipe...
                </span>
              ) : (
                "Generate Recipe"
              )}
            </button>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">{error}</div>
            )}
          </div>
        </div>

        {/* Recipe Result */}
        {recipe && (
          <div className="mt-8 bg-gray-900/60 border border-gray-800 rounded-2xl p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold text-gray-100">{recipe.title}</h2>
                <div className="mt-2 flex flex-wrap gap-3 text-sm text-gray-400">
                  <span>Prep: {recipe.prepTime} min</span>
                  <span>Cook: {recipe.cookTime} min</span>
                  <span>Servings: {recipe.servings}</span>
                </div>
              </div>
              <button
                onClick={handleSave}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  saved
                    ? "bg-emerald-600 text-white"
                    : "bg-gray-800 text-gray-400 hover:text-emerald-400"
                }`}
              >
                {saved ? "Saved" : "Save"}
              </button>
            </div>

            {/* Nutrition */}
            {recipe.nutrition && (
              <div className="mt-6 grid grid-cols-5 gap-3 text-center">
                {[
                  { label: "Calories", value: recipe.nutrition.calories, unit: "kcal" },
                  { label: "Protein", value: recipe.nutrition.protein, unit: "" },
                  { label: "Carbs", value: recipe.nutrition.carbs, unit: "" },
                  { label: "Fat", value: recipe.nutrition.fat, unit: "" },
                  { label: "Fiber", value: recipe.nutrition.fiber, unit: "" },
                ].map((n) => (
                  <div key={n.label} className="bg-gray-800/50 rounded-xl p-3">
                    <p className="text-lg font-bold text-emerald-400">{n.value}</p>
                    <p className="text-xs text-gray-500">{n.label}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Ingredients */}
            <div className="mt-6">
              <h3 className="text-xl font-semibold text-gray-200 mb-3">Ingredients</h3>
              <ul className="space-y-2">
                {Array.isArray(recipe.ingredients) &&
                  recipe.ingredients.map((ing, i) => (
                    <li key={i} className="flex items-center gap-2 text-gray-300">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full flex-shrink-0" />
                      {ing.amount} {ing.item} {ing.optional && <span className="text-gray-500 text-xs">(optional)</span>}
                    </li>
                  ))}
              </ul>
            </div>

            {/* Instructions */}
            <div className="mt-6">
              <h3 className="text-xl font-semibold text-gray-200 mb-3">Instructions</h3>
              <ol className="space-y-3">
                {Array.isArray(recipe.instructions) &&
                  recipe.instructions.map((step, i) => (
                    <li key={i} className="flex gap-3 text-gray-300">
                      <span className="flex-shrink-0 w-7 h-7 bg-emerald-600 rounded-full flex items-center justify-center text-sm font-bold text-white">
                        {i + 1}
                      </span>
                      <span className="pt-0.5">{step}</span>
                    </li>
                  ))}
              </ol>
            </div>

            {/* Tips */}
            {recipe.tips && (
              <div className="mt-6 p-4 bg-lime-500/5 border border-lime-500/20 rounded-xl">
                <p className="text-sm text-lime-400 font-medium">Chef&apos;s Tip</p>
                <p className="text-gray-400 text-sm mt-1">{recipe.tips}</p>
              </div>
            )}
          </div>
        )}

        {/* SEO Content */}
        <section className="mt-16 prose prose-invert max-w-none">
          <h2 className="text-2xl font-bold text-gray-100">
            How AI Recipe Generator Works
          </h2>
          <p className="text-gray-400">
            Our AI recipe generator uses advanced language models to create
            personalized recipes based on the ingredients you have. Simply list
            what&apos;s in your fridge, choose your dietary preferences, and get a
            complete recipe with nutrition information, step-by-step
            instructions, and cooking tips.
          </p>
          <h3 className="text-xl font-semibold text-gray-200">
            Supported Diet Types
          </h3>
          <ul className="text-gray-400 list-disc pl-6 space-y-1">
            <li>Regular - No dietary restrictions</li>
            <li>Vegetarian - No meat or fish</li>
            <li>Vegan - No animal products</li>
            <li>Keto - Low carb, high fat</li>
            <li>Mediterranean - Heart-healthy eating</li>
            <li>Gluten-Free - No wheat, barley, or rye</li>
          </ul>
        </section>
      </main>

      <footer className="border-t border-gray-800 py-8 text-center text-gray-500 text-sm">
        <p>AI Recipe Generator &copy; 2026. Create custom recipes from your ingredients.</p>
      </footer>
    </div>
  );
}
