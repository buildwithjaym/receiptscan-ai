
"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { extractReceipt } from "@/lib/ai/receipt-extractor";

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

const BUCKET = "receipt-images";
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

function getString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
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

function validateImage(file: FormDataEntryValue | null): file is File {
  return (
    file instanceof File &&
    file.size > 0 &&
    file.size <= MAX_FILE_SIZE &&
    ALLOWED_TYPES.includes(file.type)
  );
}

/* =====================================================
   1. GEMINI RECEIPT EXTRACTION
===================================================== */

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

  if (!(file instanceof File) || file.size === 0) {
    return {
      success: false,
      message: "Please provide a receipt image.",
      extraction: null,
    };
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      success: false,
      message: "Only JPG, PNG and WebP images are supported for extraction.",
      extraction: null,
    };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      success: false,
      message: "The receipt image must not exceed 10 MB.",
      extraction: null,
    };
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());

    const extraction = await extractReceipt(buffer, file.type);

    return {
      success: true,
      message: "Receipt information extracted successfully.",
      extraction,
    };
  } catch (error) {
    console.error(
      "Gemini extraction error:",
      error instanceof Error ? error.message : error
    );

    return {
      success: false,
      message:
        "Unable to analyze your receipt. Please try again or enter the details manually.",
      extraction: null,
    };
  }
}

/* =====================================================
   2. SAVE SCANNED RECEIPT
===================================================== */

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
  const detailsValue = formData.get("details");
  const itemsValue = formData.get("items");
  const sourceValue = getString(formData.get("source"));
  const metadataValue = formData.get("extractionMetadata");

  /* ---------------------------------------------
     Validate image and source
  --------------------------------------------- */

  if (!validateImage(file)) {
    return {
      success: false,
      message:
        "Invalid image. Please upload a JPG, PNG or WebP image under 10 MB.",
    };
  }

  if (!["camera", "upload"].includes(sourceValue)) {
    return {
      success: false,
      message: "Invalid receipt source.",
    };
  }

  /* ---------------------------------------------
     Parse submitted data
  --------------------------------------------- */

  let details: Record<string, unknown>;
  let items: unknown;
  let extractionMetadata: Record<string, unknown> = {};

  try {
    details = JSON.parse(String(detailsValue ?? ""));

    items = JSON.parse(String(itemsValue ?? ""));

    if (metadataValue) {
      const parsedMetadata = JSON.parse(String(metadataValue));

      if (
        parsedMetadata !== null &&
        (typeof parsedMetadata !== "object" ||
          Array.isArray(parsedMetadata))
      ) {
        throw new Error("Invalid metadata.");
      }

      extractionMetadata = parsedMetadata ?? {};
    }
  } catch {
    return {
      success: false,
      message: "Invalid receipt information. Please review your entries.",
    };
  }

  if (
    !details ||
    typeof details !== "object" ||
    Array.isArray(details) ||
    !Array.isArray(items)
  ) {
    return {
      success: false,
      message: "Invalid receipt submission.",
    };
  }

  /* ---------------------------------------------
     Validate receipt details
  --------------------------------------------- */

  const merchantName = getString(details.merchant_name);
  const receiptDate = getString(details.receipt_date);
  const categoryId = getString(details.category_id) || null;

  const currencyCode = getString(details.currency_code).toUpperCase();

  const paymentMethod =
    getString(details.payment_method) || null;

  const notes = getString(details.notes) || null;

  const subtotal = Number(details.subtotal);
  const taxAmount = Number(details.tax_amount);
  const discountAmount = Number(details.discount_amount);
  const totalAmount = Number(details.total_amount);

  if (!merchantName || merchantName.length > 255) {
    return {
      success: false,
      message: "Please enter a valid merchant name.",
    };
  }

  if (!isValidDate(receiptDate)) {
    return {
      success: false,
      message: "Please provide a valid receipt date.",
    };
  }

  if (!/^[A-Z]{3}$/.test(currencyCode)) {
    return {
      success: false,
      message: "Please provide a valid currency code.",
    };
  }

  const amounts = [
    subtotal,
    taxAmount,
    discountAmount,
    totalAmount,
  ];

  if (
    !amounts.every(
      (amount) =>
        Number.isFinite(amount) &&
        amount >= 0 &&
        amount <= 999999999999
    )
  ) {
    return {
      success: false,
      message: "Please check the receipt amounts.",
    };
  }

  /* ---------------------------------------------
     Validate category ownership
  --------------------------------------------- */

  if (categoryId) {
    const { data: category, error } = await supabase
      .from("categories")
      .select("id")
      .eq("id", categoryId)
      .or(`is_system.eq.true,user_id.eq.${user.id}`)
      .maybeSingle();

    if (error || !category) {
      return {
        success: false,
        message: "The selected category is invalid.",
      };
    }
  }

  /* ---------------------------------------------
     Validate receipt items
  --------------------------------------------- */

  const validatedItems: ReceiptItemInput[] = [];

  if (items.length > 500) {
    return {
      success: false,
      message: "Too many receipt items were submitted.",
    };
  }

  for (const rawItem of items) {
    if (
      !rawItem ||
      typeof rawItem !== "object" ||
      Array.isArray(rawItem)
    ) {
      return {
        success: false,
        message: "Invalid receipt item information.",
      };
    }

    const item = rawItem as Record<string, unknown>;

    const name = getString(item.item_name);
    const quantity = Number(item.quantity);
    const unitPrice = Number(item.unit_price);
    const itemTotal = Number(item.total_price);

    if (
      !name ||
      name.length > 255 ||
      !Number.isFinite(quantity) ||
      quantity <= 0 ||
      quantity > 999999999 ||
      !Number.isFinite(unitPrice) ||
      unitPrice < 0 ||
      unitPrice > 999999999999 ||
      !Number.isFinite(itemTotal) ||
      itemTotal < 0 ||
      itemTotal > 999999999999
    ) {
      return {
        success: false,
        message: "Please check all receipt items.",
      };
    }

    validatedItems.push({
      item_name: name,
      quantity,
      unit_price: unitPrice,
      total_price: itemTotal,
    });
  }



  const extension =
    file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
        ? "webp"
        : "jpg";

  const imagePath =
    `${user.id}/${crypto.randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(imagePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    console.error("Receipt upload error:", uploadError.message);

    return {
      success: false,
      message: "Unable to upload your receipt image.",
    };
  }

  

  const hasExtraction =
    Object.keys(extractionMetadata).length > 0;

  const { data: receipt, error: receiptError } = await supabase
    .from("receipts")
    .insert({
      user_id: user.id,
      merchant_name: merchantName,
      receipt_date: receiptDate,
      category_id: categoryId,
      currency_code: currencyCode,
      subtotal,
      tax_amount: taxAmount,
      discount_amount: discountAmount,
      total_amount: totalAmount,
      payment_method: paymentMethod,
      notes,
      image_path: imagePath,
      source: sourceValue,
      extraction_status: hasExtraction ? "completed" : "manual",
      verification_status: hasExtraction ? "needs_review" : "unverified",
      extraction_metadata: extractionMetadata,
    })
    .select("id")
    .single();

  if (receiptError || !receipt) {
    await supabase.storage
      .from(BUCKET)
      .remove([imagePath]);

    console.error("Receipt save error:", receiptError?.message);

    return {
      success: false,
      message: "Unable to save your receipt information.",
    };
  }


  if (validatedItems.length > 0) {
    const { error: itemsError } = await supabase
      .from("receipt_items")
      .insert(
        validatedItems.map((item) => ({
          ...item,
          receipt_id: receipt.id,
        }))
      );

    if (itemsError) {
      console.error("Receipt items error:", itemsError.message);

      await supabase
        .from("receipts")
        .delete()
        .eq("id", receipt.id)
        .eq("user_id", user.id);

      await supabase.storage
        .from(BUCKET)
        .remove([imagePath]);

      return {
        success: false,
        message: "Unable to save the receipt items.",
      };
    }
  }



  revalidatePath("/users/scan");
  revalidatePath("/users/expenses");
  revalidatePath("/users/history");
  revalidatePath("/users/dashboard");

  return {
    success: true,
    message: "Receipt saved successfully.",
    receiptId: receipt.id,
  };
}
