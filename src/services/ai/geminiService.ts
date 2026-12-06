import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

if (!apiKey) {
  throw new Error(
    "Missing EXPO_PUBLIC_GEMINI_API_KEY. Add it to your .env file."
  );
}

export const gemini = new GoogleGenAI({apiKey})

export const GEMINI_MODEL = "gemini-3.5-flash-lite";