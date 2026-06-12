import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");
    const saved = searchParams.get("saved") === "true";

    const where: Record<string, unknown> = {};
    if (sessionId) where.sessionId = sessionId;
    if (saved) where.isSaved = true;

    const recipes = await prisma.recipe.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 30,
    });

    return NextResponse.json({ recipes });
  } catch (error: unknown) {
    console.error("Fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch recipes" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, isSaved } = await req.json();
    const updated = await prisma.recipe.update({
      where: { id },
      data: { isSaved },
    });
    return NextResponse.json({ recipe: updated });
  } catch (error: unknown) {
    console.error("Save error:", error);
    return NextResponse.json({ error: "Failed to update recipe" }, { status: 500 });
  }
}
