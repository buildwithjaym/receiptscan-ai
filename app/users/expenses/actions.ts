
"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Expense } from "@/components/users/expenses/types";

export type ActionResult = {
  success: boolean;
  message: string;
  expenseId?: string;
};

type ExpenseData = {
  merchant_name: string;
  receipt_date: string;
  category_id: string | null;
  currency_code: string;
  payment_method: string | null;
  notes: string | null;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
};

type CategoryRow = {
  id: string;
  name: string;
};

type ReceiptRow = Omit<
  Expense,
  "category_name" | "category_id"
> & {
  category_id: string | null;
};
function getString(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function getAmount(formData: FormData, key: string): number | null {
  const raw = getString(formData, key);

  if (!raw) return 0;

  const value = Number(raw);

  return Number.isFinite(value) &&
    value >= 0 &&
    value <= 999999999999
    ? value
    : null;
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

  return {
    supabase,
    user: error ? null : user,
  };
}

function validateExpense(
  formData: FormData
): { data: ExpenseData } | { error: string } {
  const merchant_name = getString(formData, "merchant_name");
  const receipt_date = getString(formData, "receipt_date");
  const category_id = getString(formData, "category_id") || null;
  const currency_code = getString(
    formData,
    "currency_code"
  ).toUpperCase();

  const payment_method =
    getString(formData, "payment_method") || null;

  const notes = getString(formData, "notes") || null;

  const subtotal = getAmount(formData, "subtotal");
  const tax_amount = getAmount(formData, "tax_amount");
  const discount_amount = getAmount(formData, "discount_amount");
  const total_amount = getAmount(formData, "total_amount");

  if (!merchant_name || merchant_name.length > 255) {
    return { error: "Please enter a valid merchant name." };
  }

  if (!isValidDate(receipt_date)) {
    return { error: "Please provide a valid receipt date." };
  }

  if (!/^[A-Z]{3}$/.test(currency_code)) {
    return { error: "Please provide a valid currency code." };
  }

  if (
    subtotal === null ||
    tax_amount === null ||
    discount_amount === null ||
    total_amount === null
  ) {
    return {
      error: "Amounts must be valid non-negative numbers.",
    };
  }

  return {
    data: {
      merchant_name,
      receipt_date,
      category_id,
      currency_code,
      payment_method,
      notes,
      subtotal,
      tax_amount,
      discount_amount,
      total_amount,
    },
  };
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

function revalidateExpensePages() {
  revalidatePath("/users/expenses");
  revalidatePath("/users/dashboard");
  revalidatePath("/users/history");
  revalidatePath("/users/scan");
}

export async function createExpense(
  formData: FormData
): Promise<ActionResult> {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return {
      success: false,
      message: "Your session has expired. Please log in again.",
    };
  }

  const validated = validateExpense(formData);

  if (!("data" in validated)) {
    return {
      success: false,
      message: validated.error,
    };
  }

  const validCategory = await validateCategory(
    supabase,
    validated.data.category_id,
    user.id
  );

  if (!validCategory) {
    return {
      success: false,
      message: "The selected category is invalid.",
    };
  }

  const { data, error } = await supabase
    .from("receipts")
    .insert({
      ...validated.data,
      user_id: user.id,
      source: "manual",
      extraction_status: "manual",
      verification_status: "unverified",
    })
    .select("id")
    .single();

  if (error || !data) {
    console.error("Create expense error:", error?.message);

    return {
      success: false,
      message: "Unable to save your expense. Please try again.",
    };
  }

  revalidateExpensePages();

  return {
    success: true,
    message: "Expense added successfully.",
    expenseId: data.id,
  };
}

export async function updateExpense(
  formData: FormData
): Promise<ActionResult> {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return {
      success: false,
      message: "Your session has expired. Please log in again.",
    };
  }

  const expenseId = getString(formData, "id");

  if (!expenseId) {
    return {
      success: false,
      message: "Expense ID is missing.",
    };
  }

  const validated = validateExpense(formData);

  if (!("data" in validated)) {
    return {
      success: false,
      message: validated.error,
    };
  }

  const validCategory = await validateCategory(
    supabase,
    validated.data.category_id,
    user.id
  );

  if (!validCategory) {
    return {
      success: false,
      message: "The selected category is invalid.",
    };
  }

  const { data, error } = await supabase
    .from("receipts")
    .update(validated.data)
    .eq("id", expenseId)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Update expense error:", error.message);

    return {
      success: false,
      message: "Unable to update this expense.",
    };
  }

  if (!data) {
    return {
      success: false,
      message: "Expense not found or you do not have permission to edit it.",
    };
  }

  revalidateExpensePages();

  return {
    success: true,
    message: "Expense updated successfully.",
    expenseId: data.id,
  };
}

export async function deleteExpense(
  expenseId: string
): Promise<ActionResult> {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return {
      success: false,
      message: "Your session has expired. Please log in again.",
    };
  }

  if (!expenseId) {
    return {
      success: false,
      message: "Expense ID is required.",
    };
  }

  const { data, error } = await supabase
    .from("receipts")
    .delete()
    .eq("id", expenseId)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Delete expense error:", error.message);

    return {
      success: false,
      message: "Unable to delete this expense.",
    };
  }

  if (!data) {
    return {
      success: false,
      message: "Expense not found or already deleted.",
    };
  }

  revalidateExpensePages();

  return {
    success: true,
    message: "Expense deleted successfully.",
  };
}

export async function getExpensesForMonth(
  monthKey: string
): Promise<
  | { success: true; expenses: Expense[] }
  | { success: false; message: string; expenses: Expense[] }
> {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(monthKey);

  if (!match) {
    return {
      success: false,
      message: "The selected month is invalid.",
      expenses: [],
    };
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();

  const start = `${monthKey}-01`;
  const end = `${monthKey}-${String(lastDay).padStart(2, "0")}`;

  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return {
      success: false,
      message: "Your session has expired. Please log in again.",
      expenses: [],
    };
  }

  const { data, error } = await supabase
    .from("receipts")
    .select(
      [
        "id",
        "category_id",
        "merchant_name",
        "merchant_address",
        "receipt_number",
        "receipt_date",
        "currency_code",
        "subtotal",
        "tax_amount",
        "discount_amount",
        "total_amount",
        "payment_method",
        "image_path",
        "source",
        "extraction_status",
        "verification_status",
        "notes",
        "created_at",
        "updated_at",
      ].join(", ")
    )
    .eq("user_id", user.id)
    .gte("receipt_date", start)
    .lte("receipt_date", end)
    .order("receipt_date", { ascending: false });

  if (error) {
    console.error("Load monthly expenses error:", error.message);

    return {
      success: false,
      message: "Unable to load receipts for this month.",
      expenses: [],
    };
  }

  return {
    success: true,
    expenses: (data ?? []) as unknown as Expense[],
  };
}
