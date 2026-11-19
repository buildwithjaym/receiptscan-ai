import "server-only";

import { GoogleGenAI } from "@google/genai";
import {
  RECEIPT_RESPONSE_SCHEMA,
  type ReceiptExtraction,
} from "./receipt-schema";
import { RECEIPT_EXTRACTION_PROMPT } from "./receipt-prompt";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_RETRY_ATTEMPTS = 4;
const INITIAL_RETRY_DELAY_MS = 1_000;

const SUPPORTED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const RETRYABLE_HTTP_STATUSES = new Set([
  408,
  429,
  500,
  502,
  503,
  504,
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
    geminiClient = new GoogleGenAI({ apiKey });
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (typeof error === "string") {
    return error;
  }

  if (isRecord(error)) {
    if (typeof error.message === "string") {
      return error.message;
    }

    if (isRecord(error.error) && typeof error.error.message === "string") {
      return error.error.message;
    }
  }

  try {
    return JSON.stringify(error);
  } catch {
    return "Unknown Gemini API error.";
  }
}

function getErrorStatus(error: unknown): number | null {
  if (!isRecord(error)) {
    return null;
  }

  const possibleValues = [
    error.status,
    error.statusCode,
    error.code,
    isRecord(error.response) ? error.response.status : null,
    isRecord(error.error) ? error.error.code : null,
  ];

  for (const value of possibleValues) {
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }

    if (typeof value === "string") {
      const parsed = Number(value);

      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }
  }

  return null;
}

function isRetryableError(error: unknown): boolean {
  const status = getErrorStatus(error);
  const message = getErrorMessage(error);

  if (status !== null && RETRYABLE_HTTP_STATUSES.has(status)) {
    return true;
  }

  return /UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|overloaded|temporarily unavailable|rate limit|timed out|timeout/i.test(
    message
  );
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function generateWithRetry<T>(
  operation: () => Promise<T>
): Promise<T> {
  for (let attempt = 1; attempt <= MAX_RETRY_ATTEMPTS; attempt++) {
    try {
      return await operation();
    } catch (error) {
      const shouldRetry =
        isRetryableError(error) && attempt < MAX_RETRY_ATTEMPTS;

      if (!shouldRetry) {
        throw error;
      }

      const exponentialDelay =
        INITIAL_RETRY_DELAY_MS * 2 ** (attempt - 1);

      const jitter = Math.floor(Math.random() * 300);
      const delay = exponentialDelay + jitter;

      console.warn("[ReceiptScan] Gemini request temporarily unavailable.", {
        attempt,
        maxAttempts: MAX_RETRY_ATTEMPTS,
        status: getErrorStatus(error),
        retryInMs: delay,
      });

      await wait(delay);
    }
  }

  throw new Error("Gemini request failed after multiple attempts.");
}

function parseJsonResponse(responseText: string): unknown {
  const cleaned = responseText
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

function validateExtraction(value: unknown): ReceiptExtraction {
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
  const quality = value.quality as Record<string, unknown>;

  const confidenceByField = quality.confidence_by_field;

  if (
    !("name" in merchant) ||
    !("date" in transaction) ||
    !("currency_code" in transaction) ||
    !("total_amount" in amounts) ||
    typeof quality.overall_confidence !== "number" ||
    !isRecord(confidenceByField) ||
    typeof quality.image_quality !== "string" ||
    !(
      typeof quality.arithmetic_consistent === "boolean" ||
      quality.arithmetic_consistent === null
    ) ||
    !Array.isArray(quality.warnings) ||
    !quality.warnings.every((warning) => typeof warning === "string")
  ) {
    throw new Error(
      "Gemini returned incomplete or invalid receipt information."
    );
  }

  for (const [index, item] of value.items.entries()) {
    if (
      !isRecord(item) ||
      typeof item.item_name !== "string" ||
      !(
        typeof item.quantity === "number" ||
        item.quantity === null
      ) ||
      !(
        typeof item.unit_price === "number" ||
        item.unit_price === null
      ) ||
      !(
        typeof item.total_price === "number" ||
        item.total_price === null
      )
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

  console.info("[ReceiptScan] Starting Gemini extraction.", {
    model,
    mimeType,
    imageSize: imageBuffer.length,
  });

  try {
    const response = await generateWithRetry(() =>
      ai.models.generateContent({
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
      })
    );

    const responseText = response.text?.trim();

    if (!responseText) {
      const finishReason = response.candidates?.[0]?.finishReason;
      const blockReason = response.promptFeedback?.blockReason;

      throw new Error(
        `Gemini returned no response. Finish reason: ${
          finishReason ?? "Unknown"
        }. Block reason: ${blockReason ?? "None"}.`
      );
    }

    const extraction = validateExtraction(
      parseJsonResponse(responseText)
    );

    console.info("[ReceiptScan] Extraction successful.", {
      model,
      itemCount: extraction.items.length,
      confidence: extraction.quality.overall_confidence,
    });

    return extraction;
  } catch (error) {
    const message = getErrorMessage(error);

    console.error("[ReceiptScan] Gemini extraction failed.", {
      model,
      mimeType,
      imageSize: imageBuffer.length,
      status: getErrorStatus(error),
      error: message,
    });

    throw new Error(`Gemini receipt extraction failed: ${message}`);
  }
}
