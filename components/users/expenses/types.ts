export type Expense = {
  id: string;
  user_id?: string;
  category_id?: string | null;
  category_name?: string | null;
  merchant_name: string | null;
  merchant_address?: string | null;
  receipt_number?: string | null;
  receipt_date: string | null;
  currency_code: string;
  subtotal?: number | null;
  tax_amount?: number | null;
  discount_amount?: number | null;
  total_amount: number;
  payment_method?: string | null;
  image_path?: string | null;
  source?: "camera" | "upload" | "manual" | string;
  extraction_status?: string;
  verification_status?: string;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type ExpenseFilters = {
  search: string;
  category: string;
  verification: string;
  startDate: string;
  endDate: string;
  sort: "newest" | "oldest" | "highest" | "lowest";
};

export type ExpenseSummaryData = {
  totalReceipts: number;
  monthlyReceipts: number;
  verifiedReceipts: number;
  needsReview: number;
};
