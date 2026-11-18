
import Link from "next/link";
import { Bell, ChevronRight, Settings2 } from "lucide-react";

type DashboardHeaderProps = {
  fullName: string;
  email?: string | null;
};

export default function DashboardHeader({
  fullName,
  email,
}: DashboardHeaderProps) {
  const firstName = fullName.trim().split(/\s+/)[0] || "there";

  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-400">
          <span>Workspace</span>
          <ChevronRight size={12} />
          <span>Dashboard</span>
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
          Good day, {firstName}.
        </h1>

        <p className="mt-2 text-sm text-neutral-500">
          Here's an overview of your financial activity.
        </p>
      </div>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <div className="hidden text-right sm:block">
          <p className="text-xs font-semibold text-neutral-800">
            {fullName}
          </p>
          <p className="mt-1 max-w-[190px] truncate text-[11px] text-neutral-400">
            {email}
          </p>
        </div>

        <Link
          href="/users/profile"
          aria-label="Account settings"
          className="flex size-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-600 transition hover:bg-neutral-50 hover:text-black"
        >
          <Settings2 size={17} />
        </Link>

        <button
          type="button"
          aria-label="Notifications"
          className="relative flex size-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-600 transition hover:bg-neutral-50 hover:text-black"
        >
          <Bell size={17} />
          <span className="absolute right-2 top-2 size-1.5 rounded-full bg-neutral-900" />
        </button>
      </div>
    </header>
  );
}
