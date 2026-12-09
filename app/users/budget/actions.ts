"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  isBudgetPeriod,
  isValidDateKey,
} from "@/lib/budget/periods";

export type BudgetActionResult = {
  success: boolean;
  message: string;
  budgetId?: string;
};

type BudgetData = {
  name: string;
  amount: number;
  currency_code: string;
  period: string;
  start_date: string;
  end_date: string;
  alert_threshold: number;
  category_id: string | null;
  is_active: boolean;
};

const MAX_AMOUNT = 999999999999;

function getString(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function parseAmount(value: string): number | null {
  if (!value) return null;

  const amount = Number(value);

  return Number.isFinite(amount) &&
    amount > 0 &&
    amount <= MAX_AMOUNT
    ? amount
    : null;
}

function parseThreshold(value: string): number | null {
  if (!value) return null;

  const threshold = Number(value);

  return Number.isInteger(threshold) &&
    threshold >= 1 &&
    threshold <= 100
    ? threshold
    : null;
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

function validateBudget(
  formData: FormData
): { data: BudgetData } | { error: string } {
  const name = getString(formData, "name");
  const amount = parseAmount(getString(formData, "amount"));
  const currencyCode = getString(
    formData,
    "currency_code"
  ).toUpperCase();
  const period = getString(formData, "period");
  const startDate = getString(formData, "start_date");
  const endDate = getString(formData, "end_date");
  const alertThreshold = parseThreshold(
    getString(formData, "alert_threshold")
  );
  const categoryId = getString(formData, "category_id") || null;
  const isActive = getString(formData, "is_active") !== "false";

  if (!name || name.length > 120) {
    return {
      error: "Please enter a budget name under 120 characters.",
    };
  }

  if (amount === null) {
    return {
      error: "Please enter a budget amount greater than zero.",
    };
  }

  if (!/^[A-Z]{3}$/.test(currencyCode)) {
    return {
      error: "Please provide a valid currency code.",
    };
  }

  if (!isBudgetPeriod(period)) {
    return {
      error: "Please choose a valid budget period.",
    };
  }

  if (
    !isValidDateKey(startDate) ||
    !isValidDateKey(endDate)
  ) {
    return {
      error: "Please provide valid start and end dates.",
    };
  }

  if (endDate < startDate) {
    return {
      error: "The budget end date must be on or after the start date.",
    };
  }

  if (alertThreshold === null) {
    return {
      error: "The alert threshold must be between 1% and 100%.",
    };
  }

  return {
    data: {
      name,
      amount,
      currency_code: currencyCode,
      period,
      start_date: startDate,
      end_date: endDate,
      alert_threshold: alertThreshold,
      category_id: categoryId,
      is_active: isActive,
    },
  };
}

function revalidateBudgetPages() {
  revalidatePath("/users/budget");
  revalidatePath("/users/dashboard");
}

export async function createBudget(
  formData: FormData
): Promise<BudgetActionResult> {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return {
      success: false,
      message: "Your session has expired. Please log in again.",
    };
  }

  const validated = validateBudget(formData);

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
    .from("budgets")
    .insert({
      ...validated.data,
      user_id: user.id,
    })
    .select("id")
    .single();

  if (error || !data) {
    console.error("Create budget error:", error?.message);

    return {
      success: false,
      message: "Unable to create your budget. Please try again.",
    };
  }

  revalidateBudgetPages();

  return {
    success: true,
    message: "Budget created successfully.",
    budgetId: data.id,
  };
}

export async function updateBudget(
  formData: FormData
): Promise<BudgetActionResult> {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return {
      success: false,
      message: "Your session has expired. Please log in again.",
    };
  }

  const budgetId = getString(formData, "id");

  if (!budgetId) {
    return {
      success: false,
      message: "Budget ID is missing.",
    };
  }

  const validated = validateBudget(formData);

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
    .from("budgets")
    .update(validated.data)
    .eq("id", budgetId)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Update budget error:", error.message);

    return {
      success: false,
      message: "Unable to update this budget.",
    };
  }

  if (!data) {
    return {
      success: false,
      message:
        "Budget not found or you do not have permission to edit it.",
    };
  }

  revalidateBudgetPages();

  return {
    success: true,
    message: "Budget updated successfully.",
    budgetId: data.id,
  };
}

export async function deleteBudget(
  budgetId: string
): Promise<BudgetActionResult> {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return {
      success: false,
      message: "Your session has expired. Please log in again.",
    };
  }

  if (!budgetId) {
    return {
      success: false,
      message: "Budget ID is required.",
    };
  }

  const { data, error } = await supabase
    .from("budgets")
    .delete()
    .eq("id", budgetId)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Delete budget error:", error.message);

    return {
      success: false,
      message: "Unable to delete this budget.",
    };
  }

  if (!data) {
    return {
      success: false,
      message: "Budget not found or already deleted.",
    };
  }

  revalidateBudgetPages();

  return {
    success: true,
    message: "Budget deleted successfully.",
  };
}

export async function setBudgetActive(
  budgetId: string,
  isActive: boolean
): Promise<BudgetActionResult> {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return {
      success: false,
      message: "Your session has expired. Please log in again.",
    };
  }

  if (!budgetId) {
    return {
      success: false,
      message: "Budget ID is required.",
    };
  }

  const { data, error } = await supabase
    .from("budgets")
    .update({ is_active: isActive })
    .eq("id", budgetId)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Toggle budget error:", error.message);

    return {
      success: false,
      message: "Unable to update this budget.",
    };
  }

  if (!data) {
    return {
      success: false,
      message:
        "Budget not found or you do not have permission to edit it.",
    };
  }

  revalidateBudgetPages();

  return {
    success: true,
    message: isActive
      ? "Budget activated."
      : "Budget paused.",
    budgetId: data.id,
  };
}
