import type { BudgetPeriod } from "@/lib/budget/periods";

export type Budget = {
  id: string;
  category_id: string | null;
  category_name: string | null;
  name: string;
  amount: number;
  currency_code: string;
  period: BudgetPeriod;
  start_date: string | null;
  end_date: string | null;
  alert_threshold: number;
  is_active: boolean;
  created_at: string | null;
  spent: number;
};

export type BudgetCategory = {
  id: string;
  name: string;
  icon: string | null;
  is_system: boolean;
};

export type BudgetSummary = {
  totalAllocated: number;
  totalSpent: number;
  remaining: number;
  activeCount: number;
  usagePercent: number;
  currencyCode: string;
};
