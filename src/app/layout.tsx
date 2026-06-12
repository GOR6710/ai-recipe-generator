import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Recipe Generator - Create Custom Recipes from Ingredients",
  description:
    "Generate personalized recipes from ingredients you have at home. AI-powered recipe creator with nutrition analysis, dietary filters, and meal planning.",
  keywords: [
    "AI recipe generator",
    "recipe generator",
    "recipe from ingredients",
    "meal idea generator",
    "what to cook",
    "AI meal planner",
  ],
  openGraph: {
    title: "AI Recipe Generator - Create Custom Recipes",
    description: "Generate personalized recipes from ingredients you have at home.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-950 text-gray-100 antialiased">{children}</body>
    </html>
  );
}
