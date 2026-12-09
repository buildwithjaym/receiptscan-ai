
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ScanLine,
  ReceiptText,
  History,
  UserRound,
  Settings,
  ChevronRight,
  Sparkles,
  PiggyBank,
} from "lucide-react";

const navigationGroups = [
  {
    label: "WORKSPACE",
    items: [
      {
        label: "Dashboard",
        href: "/users/dashboard",
        icon: LayoutDashboard,
      },
      {
        label: "Expenses",
        href: "/users/expenses",
        icon: ReceiptText,
      },
      {
        label: "Scan receipt",
        href: "/users/scan",
        icon: ScanLine,
      },
      {
        label: "Receipt history",
        href: "/users/history",
        icon: History,
      },
      {
        label: "Budgets",
        href: "/users/budget",
        icon: PiggyBank,
      },
    ],
  },
  {
    label: "ACCOUNT",
    items: [
      {
        label: "My profile",
        href: "/users/profile",
        icon: UserRound,
      },
    ],
  },
];

export default function AppSidebar() {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/users/dashboard") {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <aside className="flex h-full min-h-0 flex-col bg-white">
      <div className="flex h-[76px] shrink-0 items-center border-b border-neutral-100 px-5">
        <Link
          href="/users/dashboard"
          className="flex min-w-0 items-center gap-3"
        >
          <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-neutral-200 bg-white p-1.5 shadow-sm">
            <Image
              src="/logo.png"
              alt="ReceiptScan AI"
              width={36}
              height={36}
              priority
              className="size-full object-contain"
            />
          </span>

          <span className="whitespace-nowrap text-[15px] font-bold tracking-tight text-neutral-950">
            ReceiptScan <span className="text-neutral-400">AI</span>
          </span>
        </Link>
      </div>

      <nav
        aria-label="Main navigation"
        className="min-h-0 flex-1 space-y-8 overflow-y-auto px-4 py-7"
      >
        {navigationGroups.map((group) => (
          <section key={group.label}>
            <h2 className="mb-3 px-3 text-[9px] font-bold tracking-[0.18em] text-neutral-400">
              {group.label}
            </h2>

            <div className="space-y-1.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 pr-10 transition-all duration-200 ${
                      active
                        ? "bg-neutral-950 text-white shadow-sm"
                        : "bg-transparent text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950"
                    }`}
                  >
                    <Icon
                      size={18}
                      strokeWidth={active ? 2.2 : 1.8}
                      className={`shrink-0 ${
                        active
                          ? "!text-white"
                          : "text-neutral-500 group-hover:text-neutral-950"
                      }`}
                    />

                    <span
                      className={`block min-w-0 flex-1 whitespace-nowrap text-xs font-semibold leading-5 ${
                        active
                          ? "!text-white opacity-100"
                          : "text-neutral-700"
                      }`}
                    >
                      {item.label}
                    </span>

                    {active && (
                      <ChevronRight
                        size={15}
                        className="absolute right-3 shrink-0 text-white/80"
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </nav>

      <div className="shrink-0 border-t border-neutral-100 p-4">
        <div className="relative overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
          <div className="absolute -right-8 -top-8 size-24 rounded-full border border-neutral-200" />

          <div className="relative">
            <span className="flex size-8 items-center justify-center rounded-lg bg-neutral-950 text-white">
              <Sparkles size={15} />
            </span>

            <p className="mt-3 text-xs font-bold text-neutral-900">
              Smarter spending starts here.
            </p>

            <p className="mt-1 text-[10px] leading-5 text-neutral-500">
              Keep your receipts organized and your expenses under control.
            </p>
          </div>
        </div>

        <Link
          href="/users/profile"
          className="mt-3 flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-950"
        >
          <Settings size={16} className="shrink-0" />
          <span>Account settings</span>
        </Link>
      </div>
    </aside>
  );
}
