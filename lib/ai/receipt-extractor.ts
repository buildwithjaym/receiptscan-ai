import { GoogleGenAI } from "@google/genai";

import { RECEIPT_EXTRACTION_PROMPT } from "./receipt-prompt";
import {
  RECEIPT_RESPONSE_SCHEMA,
  type ReceiptExtraction,
} from "./receipt-schema";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is not configured.");
}

const ai = new GoogleGenAI({ apiKey });

const MODEL =
  process.env.GEMINI_MODEL || "gemini-3.8-flash";

export type { ReceiptExtraction };

export async function extractReceipt(
  imageBuffer: Buffer,
  mimeType: string
): Promise<ReceiptExtraction> {
  const supportedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (!supportedTypes.includes(mimeType)) {
    throw new Error("Unsupported receipt image format.");
  }

  if (!imageBuffer.length) {
    throw new Error("Receipt image is empty.");
  }

  const base64Image = imageBuffer.toString("base64");

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: [
      {
        role: "user",
        parts: [
          {
            text: RECEIPT_EXTRACTION_PROMPT,
          },
          {
            inlineData: {
              mimeType,
              data: base64Image,
            },
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseJsonSchema: RECEIPT_RESPONSE_SCHEMA,
      temperature: 0.1,
    },
  });

  const responseText = response.text;

  if (!responseText) {
    throw new Error("Gemini returned an empty response.");
  }

  let parsed: ReceiptExtraction;

  try {
    parsed = JSON.parse(responseText);
  } catch {
    throw new Error("Gemini returned invalid JSON.");
  }

  if (
    !parsed ||
    typeof parsed !== "object" ||
    !parsed.merchant ||
    !parsed.transaction ||
    !parsed.amounts ||
    !parsed.tax_details ||
    !Array.isArray(parsed.items) ||
    !parsed.quality
  ) {
    throw new Error("Gemini returned an incomplete receipt.");
  }

  return parsed;
}
