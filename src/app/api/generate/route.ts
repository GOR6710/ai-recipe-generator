import { NextRequest, NextResponse } from "next/server";
import { openai } from "@/lib/openai";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { ingredients, dietType, prepTime, servings } = await req.json();

    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      return NextResponse.json(
        { error: "Please provide at least one ingredient" },
        { status: 400 }
      );
    }

    const dietLabel: Record<string, string> = {
      regular: "no special dietary restrictions",
      vegetarian: "vegetarian (no meat or fish)",
      vegan: "vegan (no animal products)",
      keto: "keto (low carb, high fat, under 20g net carbs)",
      mediterranean: "Mediterranean (olive oil, fish, whole grains, vegetables)",
      glutenfree: "gluten-free (no wheat, barley, rye)",
    };

    const dietDesc = dietLabel[dietType] || dietLabel.regular;

    const prompt = `You are a professional chef and recipe creator. Create a detailed recipe using these ingredients: ${ingredients.join(", ")}.

Dietary requirements: ${dietDesc}
${prepTime ? `Maximum prep + cook time: ${prepTime} minutes` : ""}
${servings ? `Servings: ${servings}` : "Servings: 4"}

Create a delicious, practical recipe. Return as JSON:
{
  "title": "Recipe Name",
  "ingredients": [{"item": "ingredient", "amount": "quantity", "optional": false}],
  "instructions": ["Step 1...", "Step 2..."],
  "nutrition": {"calories": 0, "protein": "0g", "carbs": "0g", "fat": "0g", "fiber": "0g"},
  "prepTime": 0,
  "cookTime": 0,
  "servings": 4,
  "tips": "Cooking tip or variation suggestion"
}

Return ONLY the JSON, no additional text.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.8,
      max_tokens: 2000,
    });

    const content = completion.choices[0]?.message?.content || "{}";
    let recipe;
    try {
      recipe = JSON.parse(content);
    } catch {
      const m = content.match(/\{[\s\S]*\}/);
      recipe = m ? JSON.parse(m[0]) : {};
    }

    const saved = await prisma.recipe.create({
      data: {
        title: recipe.title || "Custom Recipe",
        ingredients: recipe.ingredients || [],
        instructions: recipe.instructions || [],
        nutrition: recipe.nutrition || {},
        prepTime: recipe.prepTime || 0,
        cookTime: recipe.cookTime || 0,
        servings: recipe.servings || 4,
        dietType: dietType || "regular",
      },
    });

    return NextResponse.json({ id: saved.id, recipe });
  } catch (error: unknown) {
    console.error("Recipe generation error:", error);
    const message = error instanceof Error ? error.message : "Failed to generate recipe";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
