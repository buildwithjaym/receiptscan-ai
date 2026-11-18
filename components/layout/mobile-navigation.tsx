"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ReceiptText,
  ScanLine,
  History,
  UserRound,
} from "lucide-react";

const navigation = [
  {
    label: "Home",
    href: "/users/dashboard",
    icon: LayoutDashboard,
    type: "normal",
  },
  {
    label: "Expenses",
    href: "/users/expenses",
    icon: ReceiptText,
    type: "normal",
  },
  {
    label: "Scan",
    href: "/users/scan",
    icon: ScanLine,
    type: "scan",
  },
  {
    label: "History",
    href: "/users/history",
    icon: History,
    type: "normal",
  },
  {
    label: "Profile",
    href: "/users/profile",
    icon: UserRound,
    type: "normal",
  },
] as const;

export default function MobileNavigation() {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/users/dashboard") {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <nav
      aria-label="Mobile navigation"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-3 sm:px-5 lg:hidden"
    >
      <div className="pointer-events-auto mx-auto grid h-[76px] w-full max-w-[440px] grid-cols-5 items-center rounded-full border border-white/70 bg-white/75 px-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.10),0_2px_8px_rgba(0,0,0,0.04)] backdrop-blur-2xl backdrop-saturate-150 ring-1 ring-black/[0.03]">
        
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          if (item.type === "scan") {
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label="Scan receipt"
                aria-current={active ? "page" : undefined}
                className="group flex h-full min-w-0 flex-col items-center justify-center"
              >
                <span className="relative -mt-7 flex size-[58px] shrink-0 items-center justify-center rounded-full border-[5px] border-white bg-neutral-950 text-white shadow-[0_6px_20px_rgba(0,0,0,0.22)] transition-all duration-300 group-hover:-translate-y-1 group-active:scale-95">
                  <ScanLine size={24} strokeWidth={2.1} />
                </span>

                <span className="mt-1.5 text-[10px] font-bold tracking-wide text-neutral-950">
                  Scan
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className="group flex h-full min-w-0 flex-col items-center justify-center gap-1"
            >
              <span
                className={`flex size-[36px] shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                  active
                    ? "bg-neutral-950 text-white shadow-sm"
                    : "text-neutral-500 group-hover:bg-black/[0.05] group-hover:text-neutral-950"
                }`}
              >
                <Icon
                  size={18}
                  strokeWidth={active ? 2.2 : 1.8}
                />
              </span>

              <span
                className={`max-w-full truncate text-[9px] font-semibold leading-none transition-colors duration-200 ${
                  active
                    ? "text-neutral-950"
                    : "text-neutral-500"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}