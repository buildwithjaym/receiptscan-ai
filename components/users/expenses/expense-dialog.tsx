
"use client";

import { useEffect, useState, useTransition, type FormEvent } from "react";
import { createExpense, updateExpense } from "@/app/users/expenses/actions";
import { toast } from "sonner";
import { X, Save, Plus, ReceiptText, LoaderCircle } from "lucide-react";
import type { Expense } from "./types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  expense?: Expense | null;
  categories: { id: string; name: string }[];
  onSuccess: () => void;
};

const inputClass =
  "h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/5";

const labelClass =
  "mb-2 block text-xs font-semibold text-neutral-700";

function todayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function ExpenseDialog({
  open,
  onOpenChange,
  expense,
  categories,
  onSuccess,
}: Props) {
  const [loading, startTransition] = useTransition();

  const [merchant, setMerchant] = useState("");
  const [date, setDate] = useState(todayDate());
  const [category, setCategory] = useState("");
  const [currency, setCurrency] = useState("PHP");
  const [subtotal, setSubtotal] = useState("0");
  const [tax, setTax] = useState("0");
  const [discount, setDiscount] = useState("0");
  const [total, setTotal] = useState("0");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!open) return;

    setMerchant(expense?.merchant_name ?? "");
    setDate(expense?.receipt_date ?? todayDate());
    setCategory(expense?.category_id ?? "");
    setCurrency(expense?.currency_code?.trim() ?? "PHP");
    setSubtotal(String(expense?.subtotal ?? 0));
    setTax(String(expense?.tax_amount ?? 0));
    setDiscount(String(expense?.discount_amount ?? 0));
    setTotal(String(expense?.total_amount ?? 0));
    setPaymentMethod(expense?.payment_method ?? "");
    setNotes(expense?.notes ?? "");
  }, [open, expense]);

  useEffect(() => {
    if (!open) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !loading) {
        onOpenChange(false);
      }
    }

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [open, loading, onOpenChange]);

  if (!open) return null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    if (expense) {
      formData.append("id", expense.id);
    }

    startTransition(async () => {
      const result = expense
        ? await updateExpense(formData)
        : await createExpense(formData);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      onOpenChange(false);
      onSuccess();
    });
  }

  return (
    <div
      className="fixed inset-0 z-[110] flex items-end justify-center bg-black/45 backdrop-blur-[3px] animate-in fade-in duration-200 sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onOpenChange(false);
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-dialog-title"
        className="flex max-h-[92dvh] w-full max-w-[560px] flex-col overflow-hidden rounded-t-[26px] border border-white/70 bg-white shadow-2xl animate-in slide-in-from-bottom-6 duration-300 sm:rounded-3xl"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-neutral-100 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-neutral-950 text-white">
              {expense ? (
                <ReceiptText size={18} />
              ) : (
                <Plus size={19} />
              )}
            </span>

            <div>
              <h2
                id="expense-dialog-title"
                className="text-base font-bold text-neutral-950"
              >
                {expense ? "Edit expense" : "Add expense"}
              </h2>
              <p className="mt-0.5 text-[11px] text-neutral-500">
                {expense
                  ? "Update your transaction information."
                  : "Enter the details of your purchase."}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => onOpenChange(false)}
            aria-label="Close dialog"
            className="flex size-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 transition hover:bg-neutral-100 disabled:opacity-50"
          >
            <X size={17} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6"
        >
          <div>
            <label htmlFor="merchant_name" className={labelClass}>
              Merchant name *
            </label>
            <input
              id="merchant_name"
              name="merchant_name"
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              placeholder="e.g. SM Supermarket"
              required
              maxLength={200}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="receipt_date" className={labelClass}>
                Purchase date *
              </label>
              <input
                id="receipt_date"
                name="receipt_date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="category_id" className={labelClass}>
                Category
              </label>
              <select
                id="category_id"
                name="category_id"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
              >
                <option value="">Uncategorized</option>
                {categories.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="currency_code" className={labelClass}>
              Currency
            </label>
            <select
              id="currency_code"
              name="currency_code"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className={inputClass}
            >
              <option value="PHP">PHP — Philippine Peso</option>
              <option value="USD">USD — US Dollar</option>
              <option value="EUR">EUR — Euro</option>
              <option value="GBP">GBP — British Pound</option>
              <option value="JPY">JPY — Japanese Yen</option>
              <option value="SGD">SGD — Singapore Dollar</option>
            </select>
          </div>

          <div className="rounded-2xl border border-neutral-200 p-4">
            <h3 className="mb-4 text-xs font-bold text-neutral-950">
              Purchase breakdown
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="subtotal" className={labelClass}>
                  Subtotal
                </label>
                <input
                  id="subtotal"
                  name="subtotal"
                  type="number"
                  min="0"
                  step="0.01"
                  value={subtotal}
                  onChange={(e) => setSubtotal(e.target.value)}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="tax_amount" className={labelClass}>
                  Tax
                </label>
                <input
                  id="tax_amount"
                  name="tax_amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={tax}
                  onChange={(e) => setTax(e.target.value)}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="discount_amount" className={labelClass}>
                  Discount
                </label>
                <input
                  id="discount_amount"
                  name="discount_amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="total_amount" className={labelClass}>
                  Total amount *
                </label>
                <input
                  id="total_amount"
                  name="total_amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={total}
                  onChange={(e) => setTotal(e.target.value)}
                  required
                  className={`${inputClass} font-bold`}
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="payment_method" className={labelClass}>
              Payment method
            </label>
            <select
              id="payment_method"
              name="payment_method"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className={inputClass}
            >
              <option value="">Not specified</option>
              <option value="Cash">Cash</option>
              <option value="Credit Card">Credit card</option>
              <option value="Debit Card">Debit card</option>
              <option value="E-Wallet">E-wallet</option>
              <option value="Bank Transfer">Bank transfer</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label htmlFor="notes" className={labelClass}>
              Notes
            </label>
            <textarea
              id="notes"
              name="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              maxLength={2000}
              placeholder="Additional purchase details..."
              className="w-full resize-none rounded-xl border border-neutral-200 bg-white p-3 text-sm outline-none transition placeholder:text-neutral-400 focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/5"
            />
          </div>

          <div className="sticky bottom-0 flex gap-3 border-t border-neutral-100 bg-white py-4">
            <button
              type="button"
              disabled={loading}
              onClick={() => onOpenChange(false)}
              className="h-12 flex-1 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-12 flex-[1.5] items-center justify-center gap-2 rounded-xl bg-neutral-950 text-xs font-bold text-white transition hover:bg-neutral-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}

              {loading
                ? "Saving..."
                : expense
                  ? "Save changes"
                  : "Add expense"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
