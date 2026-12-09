export type BudgetPeriod =
  | "monthly"
  | "weekly"
  | "yearly"
  | "custom";

export type BudgetPeriodRange = {
  start: string;
  end: string;
};

export const BUDGET_PERIODS: {
  value: BudgetPeriod;
  label: string;
  description: string;
}[] = [
  {
    value: "monthly",
    label: "Monthly",
    description: "Resets every calendar month.",
  },
  {
    value: "weekly",
    label: "Weekly",
    description: "Runs from Monday to Sunday.",
  },
  {
    value: "yearly",
    label: "Yearly",
    description: "Tracks the full calendar year.",
  },
  {
    value: "custom",
    label: "Custom range",
    description: "Choose your own start and end date.",
  },
];

function toDateKey(
  year: number,
  month: number,
  day: number
): string {
  return [
    String(year).padStart(4, "0"),
    String(month).padStart(2, "0"),
    String(day).padStart(2, "0"),
  ].join("-");
}

function parseDateKey(value: string) {
  const [year, month, day] = value
    .slice(0, 10)
    .split("-")
    .map(Number);

  if (!year || !month || !day) {
    return null;
  }

  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    Number.isNaN(date.getTime()) ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day, date };
}

export function getTodayKey(
  timeZone = "Asia/Manila"
): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function getPeriodRange(
  period: BudgetPeriod,
  baseKey: string
): BudgetPeriodRange {
  const parsed = parseDateKey(baseKey);
  const fallback = getTodayKey();
  const { year, month, day } = parsed ?? {
    year: Number(fallback.slice(0, 4)),
    month: Number(fallback.slice(5, 7)),
    day: Number(fallback.slice(8, 10)),
  };

  if (period === "monthly") {
    const lastDay = new Date(
      Date.UTC(year, month, 0)
    ).getUTCDate();

    return {
      start: toDateKey(year, month, 1),
      end: toDateKey(year, month, lastDay),
    };
  }

  if (period === "weekly") {
    const date = new Date(Date.UTC(year, month - 1, day));
    const offset = (date.getUTCDay() + 6) % 7;
    const start = new Date(date);
    start.setUTCDate(start.getUTCDate() - offset);

    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 6);

    return {
      start: start.toISOString().slice(0, 10),
      end: end.toISOString().slice(0, 10),
    };
  }

  if (period === "yearly") {
    return {
      start: toDateKey(year, 1, 1),
      end: toDateKey(year, 12, 31),
    };
  }

  const key = toDateKey(year, month, day);

  return { start: key, end: key };
}

export function isValidDateKey(value: string): boolean {
  return Boolean(parseDateKey(value));
}

export function isBudgetPeriod(value: string): value is BudgetPeriod {
  return BUDGET_PERIODS.some(
    (period) => period.value === value
  );
}
