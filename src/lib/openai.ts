import OpenAI from "openai";
const g = globalThis as unknown as { openai: OpenAI };
export const openai = g.openai || new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
if (process.env.NODE_ENV !== "production") g.openai = openai;
