
import {
  ReceiptText,
  Wallet,
  ChartNoAxesCombined,
  PiggyBank,
  ArrowUpRight,
} from "lucide-react";

type DashboardStatsProps = {
  totalReceipts: number;
  totalExpenses: number;
  monthlyExpenses: number;
  activeBudgets: number;
  currencyCode: string;
};

function currency(value: number, code: string) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: code,
    maximumFractionDigits: 2,
  }).format(value);
}

export default function DashboardStats({
  totalReceipts,
  totalExpenses,
  monthlyExpenses,
  activeBudgets,
  currencyCode,
}: DashboardStatsProps) {
  const stats = [
    {
      title: "Total receipts",
      value: totalReceipts.toLocaleString("en-PH"),
      description: "Saved purchase records",
      icon: ReceiptText,
    },
    {
      title: "Total expenses",
      value: currency(totalExpenses, currencyCode),
      description: "Recorded spending",
      icon: Wallet,
    },
    {
      title: "This month",
      value: currency(monthlyExpenses, currencyCode),
      description: "Current month's spending",
      icon: ChartNoAxesCombined,
    },
    {
      title: "Active budgets",
      value: activeBudgets.toString(),
      description: "Currently active budgets",
      icon: PiggyBank,
    },
  ];

  return (
    <section aria-labelledby="overview-heading">
      <div className="mb-5">
        <h2
          id="overview-heading"
          className="text-base font-bold tracking-tight"
        >
          Financial overview
        </h2>
        <p className="mt-1 text-xs text-neutral-500">
          A summary of your recorded financial activity.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 min-[440px]:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <article
              key={stat.title}
              style={{ animationDelay: `${index * 65}ms` }}
              className="group min-w-0 animate-[dashboard-enter_500ms_ease_both] rounded-2xl border border-neutral-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-[0_10px_30px_rgba(0,0,0,0.04)] sm:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-medium text-neutral-500">
                  {stat.title}
                </p>

                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700 transition-colors group-hover:bg-neutral-950 group-hover:text-white">
                  <Icon size={17} />
                </span>
              </div>

              <p className="mt-5 break-words text-2xl font-bold tracking-tight text-neutral-950 sm:text-[27px]">
                {stat.value}
              </p>

              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-[11px] text-neutral-400">
                  {stat.description}
                </p>
                <ArrowUpRight
                  size={14}
                  className="shrink-0 text-neutral-300 transition group-hover:text-neutral-700"
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
