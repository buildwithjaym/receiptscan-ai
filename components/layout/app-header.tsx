
"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  LogOut,
  ChevronDown,
  UserRound,
  Menu,
  X,
  LoaderCircle,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

type AppHeaderProps = {
  fullName?: string | null;
  email?: string | null;
};

const pageTitles: Record<string, string> = {
  "/users/dashboard": "Dashboard",
  "/users/scan": "Scan receipt",
  "/users/expenses": "Expenses",
  "/users/history": "Receipt history",
  "/users/budget": "Budget management",
  "/users/profile": "My profile",
};

export default function AppHeader({
  fullName,
  email,
}: AppHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const pageTitle =
    pageTitles[pathname] ||
    Object.entries(pageTitles).find(
      ([path]) => pathname.startsWith(`${path}/`)
    )?.[1] ||
    "ReceiptScan AI";

  const displayName = fullName?.trim() || "My account";
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    const toastId = toast.loading("Signing out...");

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.signOut();

      if (error) {
        toast.error("Unable to sign out.", {
          id: toastId,
          description: error.message,
        });

        return;
      }

      toast.success("You have been signed out.", {
        id: toastId,
      });

      router.replace("/auth/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);

      toast.error("Something went wrong while signing out.", {
        id: toastId,
      });
    } finally {
      setLoggingOut(false);
      setMenuOpen(false);
    }
  }

  return (
    <div className="flex h-[68px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
      {/* Page title */}
      <div className="min-w-0">
        <h1 className="truncate text-sm font-bold tracking-tight text-neutral-950 sm:text-base">
          {pageTitle}
        </h1>

        <p className="mt-0.5 hidden text-[10px] text-neutral-400 sm:block">
          Manage your receipts and financial activity.
        </p>
      </div>

      {/* Account menu */}
      <div className="relative flex shrink-0 items-center gap-2">
        <div className="hidden text-right sm:block">
          <p className="max-w-[150px] truncate text-xs font-semibold text-neutral-900">
            {displayName}
          </p>

          <p className="max-w-[150px] truncate text-[10px] text-neutral-400">
            {email || "ReceiptScan AI account"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((value) => !value)}
          aria-expanded={menuOpen}
          aria-label="Open account menu"
          className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white p-1.5 transition hover:border-neutral-400 hover:bg-neutral-50"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-neutral-950 text-[10px] font-bold text-white">
            {initials || <UserRound size={15} />}
          </span>

          <ChevronDown
            size={14}
            className={`mr-1 text-neutral-400 transition-transform ${
              menuOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {menuOpen && (
          <>
            <button
              type="button"
              aria-label="Close account menu"
              className="fixed inset-0 z-40 cursor-default"
              onClick={() => setMenuOpen(false)}
            />

            <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-[240px] animate-[dashboard-enter_180ms_ease_both] rounded-2xl border border-neutral-200 bg-white p-2 shadow-[0_15px_45px_rgba(0,0,0,0.12)]">
              <div className="border-b border-neutral-100 px-3 py-3">
                <p className="truncate text-xs font-bold text-neutral-900">
                  {displayName}
                </p>

                <p className="mt-1 truncate text-[10px] text-neutral-400">
                  {email || "Your account"}
                </p>
              </div>

              <Link
                href="/users/profile"
                onClick={() => setMenuOpen(false)}
                className="mt-2 flex items-center gap-3 rounded-xl px-3 py-3 text-xs font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-950"
              >
                <UserRound size={16} />
                My profile
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                {loggingOut ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <LogOut size={16} />
                )}

                {loggingOut ? "Signing out..." : "Sign out"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
