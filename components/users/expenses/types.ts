export type Expense = {
  id: string;
  user_id?: string;
  category_id?: string | null;
  merchant_name: string | null;
  merchant_address?: string | null;
  receipt_number?: string | null;
  receipt_date: string | null;
  currency_code: string;
  subtotal?: number;
  tax_amount?: number;
  discount_amount?: number;
  total_amount: number;
  payment_method?: string | null;
  image_path?: string | null;
  source?: "camera" | "upload" | "manual";
  extraction_status?: string;
  verification_status?: string;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
  category_name?: string | null;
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
