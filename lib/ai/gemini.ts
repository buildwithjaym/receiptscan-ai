
import "server-only";

import { GoogleGenAI } from "@google/genai";
import {
  RECEIPT_RESPONSE_SCHEMA,
  type ReceiptExtraction,
} from "./receipt-schema";
import { RECEIPT_EXTRACTION_PROMPT } from "./receipt-prompt";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

const SUPPORTED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

let geminiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is missing. Check your environment variables."
    );
  }

  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey,
    });
  }

  return geminiClient;
}

function getGeminiModel(): string {
  const model = process.env.GEMINI_MODEL?.trim();

  if (!model) {
    throw new Error(
      "GEMINI_MODEL is missing. Check your environment variables."
    );
  }

  return model;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string") {
    return error;
  }

  try {
    return JSON.stringify(error);
  } catch {
    return "Unknown Gemini API error.";
  }
}

function parseJsonResponse(text: string): unknown {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");

  try {
    return JSON.parse(cleaned);
  } catch {
    throw new Error(
      "Gemini returned invalid JSON. Check the response schema and model output."
    );
  }
}

function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
}

function validateExtraction(
  value: unknown
): ReceiptExtraction {
  if (!isRecord(value)) {
    throw new Error("Gemini returned an invalid receipt object.");
  }

  const requiredObjects = [
    "merchant",
    "transaction",
    "amounts",
    "tax_details",
    "quality",
  ];

  for (const key of requiredObjects) {
    if (!isRecord(value[key])) {
      throw new Error(
        `Gemini response is missing a valid "${key}" object.`
      );
    }
  }

  if (!Array.isArray(value.items)) {
    throw new Error(
      'Gemini response is missing the required "items" array.'
    );
  }

  const merchant = value.merchant as Record<string, unknown>;
  const transaction = value.transaction as Record<string, unknown>;
  const amounts = value.amounts as Record<string, unknown>;
  const taxDetails = value.tax_details as Record<string, unknown>;
  const quality = value.quality as Record<string, unknown>;

  if (
    !("name" in merchant) ||
    !("date" in transaction) ||
    !("currency_code" in transaction) ||
    !("total_amount" in amounts) ||
    !("overall_confidence" in quality) ||
    !("confidence_by_field" in quality) ||
    !("image_quality" in quality) ||
    !("arithmetic_consistent" in quality) ||
    !("warnings" in quality)
  ) {
    throw new Error(
      "Gemini returned incomplete receipt information."
    );
  }

  for (const [index, item] of value.items.entries()) {
    if (
      !isRecord(item) ||
      !("item_name" in item) ||
      !("quantity" in item) ||
      !("unit_price" in item) ||
      !("total_price" in item)
    ) {
      throw new Error(
        `Gemini returned an invalid receipt item at position ${index + 1}.`
      );
    }
  }

  return value as unknown as ReceiptExtraction;
}

export async function analyzeReceiptImage(
  imageBuffer: Buffer,
  mimeType: string
): Promise<ReceiptExtraction> {
  if (!Buffer.isBuffer(imageBuffer) || imageBuffer.length === 0) {
    throw new Error("The receipt image is empty or invalid.");
  }

  if (imageBuffer.length > MAX_IMAGE_SIZE) {
    throw new Error("The receipt image exceeds the 10 MB limit.");
  }

  if (!SUPPORTED_MIME_TYPES.has(mimeType)) {
    throw new Error(`Unsupported receipt image format: ${mimeType}`);
  }

  const ai = getGeminiClient();
  const model = getGeminiModel();

  console.info("[ReceiptScan] Starting extraction", {
    model,
    mimeType,
    imageSize: imageBuffer.length,
  });

  try {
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

    const responseText = response.text?.trim();

    if (!responseText) {
      const finishReason =
        response.candidates?.[0]?.finishReason;

      const blockReason =
        response.promptFeedback?.blockReason;

      throw new Error(
        `Gemini returned no response. Finish reason: ${
          finishReason ?? "Unknown"
        }. Block reason: ${blockReason ?? "None"}.`
      );
    }

    const parsed = parseJsonResponse(responseText);
    const extraction = validateExtraction(parsed);

    console.info("[ReceiptScan] Extraction successful", {
      model,
      itemCount: extraction.items.length,
      confidence: extraction.quality.overall_confidence,
    });

    return extraction;
  } catch (error) {
    const message = getErrorMessage(error);

    console.error("[ReceiptScan] Gemini API error", {
      model,
      mimeType,
      imageSize: imageBuffer.length,
      error: message,
    });

    throw new Error(`Gemini receipt extraction failed: ${message}`);
  }
}
