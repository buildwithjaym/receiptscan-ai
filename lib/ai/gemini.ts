import "server-only";

import { GoogleGenAI } from "@google/genai";
import {
  RECEIPT_RESPONSE_SCHEMA,
  type ReceiptExtraction,
} from "./receipt-schema";
import { RECEIPT_EXTRACTION_PROMPT } from "./receipt-prompt";

let geminiClient: GoogleGenAI | null = null;

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey,
    });
  }

  return geminiClient;
}

function getGeminiModel() {
  const model = process.env.GEMINI_MODEL?.trim();

  if (!model) {
    throw new Error("GEMINI_MODEL is not configured.");
  }

  return model;
}

export async function analyzeReceiptImage(
  imageBuffer: Buffer,
  mimeType: string
): Promise<ReceiptExtraction> {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (!allowedTypes.includes(mimeType)) {
    throw new Error("Unsupported receipt image format.");
  }

  if (!imageBuffer.length) {
    throw new Error("Receipt image is empty.");
  }

  const ai = getGeminiClient();
  const model = getGeminiModel();

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        inlineData: {
          mimeType,
          data: imageBuffer.toString("base64"),
        },
      },
      {
        text: RECEIPT_EXTRACTION_PROMPT,
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseJsonSchema: RECEIPT_RESPONSE_SCHEMA,
      temperature: 0.1,
      maxOutputTokens: 8192,
    },
  });

  const responseText = response.text;

  if (!responseText) {
    throw new Error("Gemini returned an empty response.");
  }

  let extraction: unknown;

  try {
    extraction = JSON.parse(responseText);
  } catch {
    throw new Error("Gemini returned invalid JSON.");
  }

  if (
    !extraction ||
    typeof extraction !== "object" ||
    Array.isArray(extraction)
  ) {
    throw new Error("Gemini returned an invalid receipt structure.");
  }

  const result = extraction as ReceiptExtraction;

  if (
    !result.merchant ||
    !result.transaction ||
    !result.amounts ||
    !result.tax_details ||
    !Array.isArray(result.items) ||
    !result.quality
  ) {
    throw new Error("Gemini response is missing required receipt fields.");
  }

  return result;
}
