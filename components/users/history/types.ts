
import type { Expense } from "@/components/users/expenses/types";

export type HistoryReceiptItem = {
  id: string;
  receipt_id: string;
  item_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
};

export type HistoryReceipt = Expense & {
  items: HistoryReceiptItem[];
  image_url: string | null;
};

export type HistoryCategory = {
  id: string;
  name: string;
  icon: string | null;
};

export type HistorySummary = {
  totalReceipts: number;
  monthlyReceipts: number;
  totalSpent: number;
};
