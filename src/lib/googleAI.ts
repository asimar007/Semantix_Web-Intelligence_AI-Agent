import { GoogleGenAI } from "@google/genai";

let client: GoogleGenAI | undefined;

export function getGoogleAI() {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    throw new Error("Google API key not configured");
  }
  return (client ??= new GoogleGenAI({ apiKey }));
}
