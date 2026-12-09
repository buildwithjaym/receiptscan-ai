
"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { extractReceipt } from "@/lib/ai/receipt-extractor";
import { isCapacityError } from "@/lib/ai/gemini";
import type { ReceiptExtraction } from "@/lib/ai/receipt-extractor";

type ActionResult = {
  success: boolean;
  message: string;
  receiptId?: string;
};

type ExtractionResult = {
  success: boolean;
  message: string;
  extraction: ReceiptExtraction | null;
};

type ReceiptItemInput = {
  item_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
};

type ReceiptDetailsInput = {
  merchant_name: string;
  merchant_address: string | null;
  receipt_number: string | null;
  receipt_date: string;
  category_id: string | null;
  currency_code: string;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  payment_method: string | null;
  notes: string | null;
};

const BUCKET = "receipt-images";
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_METADATA_SIZE = 1024 * 1024;
const MAX_ITEMS = 500;
const MAX_AMOUNT = 999999999999;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

function getString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function parseAmount(value: unknown): number | null {
  if (
    (typeof value !== "string" && typeof value !== "number") ||
    String(value).trim() === ""
  ) {
    return null;
  }

  const amount = Number(value);

  if (
    !Number.isFinite(amount) ||
    amount < 0 ||
    amount > MAX_AMOUNT
  ) {
    return null;
  }

  return amount;
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function parseObject(
  value: FormDataEntryValue | null
): Record<string, unknown> | null {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(value);

    if (
      !parsed ||
      typeof parsed !== "object" ||
      Array.isArray(parsed)
    ) {
      return null;
    }

    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

function validateImage(
  value: FormDataEntryValue | null
): value is File {
  return (
    value instanceof File &&
    value.size > 0 &&
    value.size <= MAX_FILE_SIZE &&
    ALLOWED_TYPES.includes(value.type)
  );
}

async function getAuthenticatedClient() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { supabase, user: null };
  }

  return { supabase, user };
}

function validateDetails(
  input: Record<string, unknown>
): ReceiptDetailsInput | null {
  const merchantName = getString(input.merchant_name);
  const merchantAddress = getString(input.merchant_address);
  const receiptNumber = getString(input.receipt_number);
  const receiptDate = getString(input.receipt_date);
  const currencyCode = getString(input.currency_code).toUpperCase();

  const subtotal = parseAmount(input.subtotal);
  const taxAmount = parseAmount(input.tax_amount);
  const discountAmount = parseAmount(input.discount_amount);
  const totalAmount = parseAmount(input.total_amount);

  if (
    !merchantName ||
    merchantName.length > 255 ||
    !isValidDate(receiptDate) ||
    !/^[A-Z]{3}$/.test(currencyCode) ||
    subtotal === null ||
    taxAmount === null ||
    discountAmount === null ||
    totalAmount === null
  ) {
    return null;
  }

  if (
    merchantAddress.length > 1000 ||
    receiptNumber.length > 255
  ) {
    return null;
  }

  const categoryId = getString(input.category_id);
  const paymentMethod = getString(input.payment_method);
  const notes = getString(input.notes);

  if (
    paymentMethod.length > 100 ||
    notes.length > 5000
  ) {
    return null;
  }

  return {
    merchant_name: merchantName,
    merchant_address: merchantAddress || null,
    receipt_number: receiptNumber || null,
    receipt_date: receiptDate,
    category_id: categoryId || null,
    currency_code: currencyCode,
    subtotal: subtotal,
    tax_amount: taxAmount,
    discount_amount: discountAmount,
    total_amount: totalAmount,
    payment_method: paymentMethod || null,
    notes: notes || null,
  };
}

function validateItems(
  value: unknown
): ReceiptItemInput[] | null {
  if (!Array.isArray(value) || value.length > MAX_ITEMS) {
    return null;
  }

  const result: ReceiptItemInput[] = [];

  for (const rawItem of value) {
    if (
      !rawItem ||
      typeof rawItem !== "object" ||
      Array.isArray(rawItem)
    ) {
      return null;
    }

    const item = rawItem as Record<string, unknown>;

    const itemName = getString(item.item_name);
    const quantity = parseAmount(item.quantity);
    const unitPrice = parseAmount(item.unit_price);
    const totalPrice = parseAmount(item.total_price);

    if (
      !itemName ||
      itemName.length > 255 ||
      quantity === null ||
      quantity <= 0 ||
      quantity > 999999999 ||
      unitPrice === null ||
      totalPrice === null
    ) {
      return null;
    }

    result.push({
      item_name: itemName,
      quantity,
      unit_price: unitPrice,
      total_price: totalPrice,
    });
  }

  return result;
}

async function validateCategory(
  supabase: Awaited<ReturnType<typeof createClient>>,
  categoryId: string | null,
  userId: string
): Promise<boolean> {
  if (!categoryId) return true;

  const { data, error } = await supabase
    .from("categories")
    .select("id")
    .eq("id", categoryId)
    .or(`is_system.eq.true,user_id.eq.${userId}`)
    .maybeSingle();

  return !error && Boolean(data);
}

function revalidateReceiptPages() {
  revalidatePath("/users/scan");
  revalidatePath("/users/expenses");
  revalidatePath("/users/history");
  revalidatePath("/users/dashboard");
  revalidatePath("/users/budget");
}

export async function extractScannedReceipt(
  formData: FormData
): Promise<ExtractionResult> {
  const { user } = await getAuthenticatedClient();

  if (!user) {
    return {
      success: false,
      message: "Your session has expired. Please log in again.",
      extraction: null,
    };
  }

  const file = formData.get("image");

  if (!validateImage(file)) {
    return {
      success: false,
      message: "Please provide a valid JPG, PNG or WebP image under 10 MB.",
      extraction: null,
    };
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());

    if (!buffer.length) {
      throw new Error("The uploaded image is empty.");
    }

    console.info("[ReceiptScan] Starting Gemini extraction", {
      fileType: file.type,
      fileSize: file.size,
      model: process.env.GEMINI_MODEL || "Not configured",
    });

    const extraction = await extractReceipt(buffer, file.type);

    if (!extraction) {
      throw new Error("Gemini returned an empty extraction result.");
    }

    console.info("[ReceiptScan] Extraction completed successfully.");

    return {
      success: true,
      message: "Receipt information extracted successfully.",
      extraction,
    };
  } catch (error) {
    console.error("[ReceiptScan] Gemini extraction failed:", error);

    const errorMessage =
      error instanceof Error
        ? error.message
        : String(error);

    if (isCapacityError(error)) {
      return {
        success: false,
        message:
          "The AI service is temporarily at capacity. Please try again in a minute.",
        extraction: null,
      };
    }

    return {
      success: false,
      message:
        process.env.NODE_ENV === "development"
          ? `Gemini extraction failed: ${errorMessage}`
          : "Unable to analyze your receipt. Please try again.",
      extraction: null,
    };
  }
}

export async function saveScannedReceipt(
  formData: FormData
): Promise<ActionResult> {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return {
      success: false,
      message: "Your session has expired. Please log in again.",
    };
  }

  const file = formData.get("image");
  const source = getString(formData.get("source"));
  const isManual = source === "manual";

  if (!["camera", "upload", "manual"].includes(source)) {
    return {
      success: false,
      message: "Invalid receipt source.",
    };
  }

  if (!isManual && !validateImage(file)) {
    return {
      success: false,
      message: "Invalid receipt image. Please upload a supported image under 10 MB.",
    };
  }

  const rawDetails = parseObject(formData.get("details"));
  const rawItemsValue = formData.get("items");

  if (!rawDetails || typeof rawItemsValue !== "string") {
    return {
      success: false,
      message: "Invalid receipt information.",
    };
  }

  let parsedItems: unknown;

  try {
    parsedItems = JSON.parse(rawItemsValue);
  } catch {
    return {
      success: false,
      message: "Invalid receipt items.",
    };
  }

  const details = validateDetails(rawDetails);
  const items = validateItems(parsedItems);

  if (!details) {
    return {
      success: false,
      message: "Please complete all required receipt details and enter valid amounts.",
    };
  }

  if (!items) {
    return {
      success: false,
      message: "Please review the quantity and prices of your receipt items.",
    };
  }

  const metadataValue = formData.get("extractionMetadata");
  let extractionMetadata: Record<string, unknown> = {};

  if (metadataValue !== null && metadataValue !== "null") {
    if (
      typeof metadataValue !== "string" ||
      metadataValue.length > MAX_METADATA_SIZE
    ) {
      return {
        success: false,
        message: "Receipt extraction metadata is invalid or too large.",
      };
    }

    const parsedMetadata = parseObject(metadataValue);

    if (!parsedMetadata) {
      return {
        success: false,
        message: "Invalid receipt extraction metadata.",
      };
    }

    extractionMetadata = parsedMetadata;
  }

  const validCategory = await validateCategory(
    supabase,
    details.category_id,
    user.id
  );

  if (!validCategory) {
    return {
      success: false,
      message: "The selected category is invalid.",
    };
  }

  let imagePath: string | null = null;

  if (!isManual) {
    if (!validateImage(file)) {
      return {
        success: false,
        message: "Invalid receipt image. Please upload a supported image under 10 MB.",
      };
    }

    const extension =
      file.type === "image/png"
        ? "png"
        : file.type === "image/webp"
          ? "webp"
          : "jpg";

    imagePath = `${user.id}/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(imagePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("[ReceiptScan] Image upload failed:", uploadError);

      return {
        success: false,
        message: "Unable to upload your receipt image.",
      };
    }
  }

  const hasExtraction = Object.keys(extractionMetadata).length > 0;

  const { data: receipt, error: receiptError } = await supabase
    .from("receipts")
    .insert({
      user_id: user.id,
      ...details,
      image_path: imagePath,
      source,
      extraction_status: hasExtraction ? "completed" : "manual",
      verification_status: hasExtraction ? "verified" : "unverified",
      extraction_metadata: extractionMetadata,
    })
    .select("id")
    .single();

  if (receiptError || !receipt) {
    if (imagePath) {
      await supabase.storage.from(BUCKET).remove([imagePath]);
    }

    console.error("[ReceiptScan] Receipt database error:", receiptError);

    return {
      success: false,
      message: "Unable to save your receipt.",
    };
  }

  if (items.length > 0) {
    const { error: itemsError } = await supabase
      .from("receipt_items")
      .insert(
        items.map((item) => ({
          ...item,
          receipt_id: receipt.id,
        }))
      );

    if (itemsError) {
      await supabase
        .from("receipts")
        .delete()
        .eq("id", receipt.id)
        .eq("user_id", user.id);

      if (imagePath) {
        await supabase.storage.from(BUCKET).remove([imagePath]);
      }

      console.error("[ReceiptScan] Receipt items database error:", itemsError);

      return {
        success: false,
        message: "Unable to save the purchased items.",
      };
    }
  }

  revalidateReceiptPages();

  return {
    success: true,
    message: "Receipt saved successfully.",
    receiptId: receipt.id,
  };
}
