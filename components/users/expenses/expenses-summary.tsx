
import {
  ReceiptText,
  CalendarDays,
  BadgeCheck,
  AlertCircle,
} from "lucide-react";
import type { Expense, ExpenseSummaryData } from "./types";

type Props = {
  expenses: Expense[];
  summary: ExpenseSummaryData;
};

function getCurrencyTotals(expenses: Expense[]) {
  const totals = new Map<string, number>();

  expenses.forEach((expense) => {
    const currency = expense.currency_code.trim();

    totals.set(
      currency,
      (totals.get(currency) ?? 0) +
        Number(expense.total_amount || 0)
    );
  });

  return Array.from(totals.entries());
}

function money(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export default function ExpensesSummary({
  expenses,
  summary,
}: Props) {
  const totals = getCurrencyTotals(expenses);

  const cards = [
    {
      label: "Total receipts",
      value: summary.totalReceipts.toLocaleString(),
      icon: ReceiptText,
      description: "All recorded purchases",
    },
    {
      label: "This month",
      value: summary.monthlyReceipts.toLocaleString(),
      icon: CalendarDays,
      description: "Receipts this month",
    },
    {
      label: "Verified",
      value: summary.verifiedReceipts.toLocaleString(),
      icon: BadgeCheck,
      description: "Reviewed and confirmed",
    },
    {
      label: "Needs review",
      value: summary.needsReview.toLocaleString(),
      icon: AlertCircle,
      description: "Requires your attention",
    },
  ];

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              key={card.label}
              className="group rounded-2xl border border-neutral-200 bg-white p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-neutral-500 sm:text-xs">
                  {card.label}
                </span>

                <span className="flex size-9 items-center justify-center rounded-xl bg-neutral-100 transition group-hover:bg-neutral-950 group-hover:text-white">
                  <Icon size={17} />
                </span>
              </div>

              <p className="mt-5 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
                {card.value}
              </p>

              <p className="mt-1 text-[10px] text-neutral-400 sm:text-xs">
                {card.description}
              </p>
            </article>
          );
        })}
      </div>

      <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5">
        <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
          Total recorded spending
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">
          {totals.length ? (
            totals.map(([currency, amount]) => (
              <div key={currency}>
                <p className="text-xl font-bold tracking-tight text-neutral-950 sm:text-2xl">
                  {money(amount, currency)}
                </p>
                <p className="mt-1 text-[10px] text-neutral-400">
                  {currency}
                </p>
              </div>
            ))
          ) : (
            <p className="text-xl font-bold text-neutral-950">
              No spending recorded
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
