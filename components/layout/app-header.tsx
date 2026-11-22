
"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";

import {
  LogOut,
  ChevronDown,
  UserRound,
  LoaderCircle,
  Settings,
} from "lucide-react";

import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

type AppHeaderProps = {
  fullName?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
};

const pageTitles: Record<string, string> = {
  "/users/dashboard": "Dashboard",
  "/users/scan": "Scan receipt",
  "/users/expenses": "Expenses",
  "/users/history": "Receipt history",
  "/users/budget": "Budget management",
  "/users/profile": "My profile",
};

function ProfileAvatar({
  avatarUrl,
  fullName,
  size = "size-9",
}: {
  avatarUrl?: string | null;
  fullName: string;
  size?: string;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [avatarUrl]);

  const initials =
    fullName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U";

  return (
    <span
      className={`relative flex ${size} shrink-0 items-center justify-center overflow-hidden rounded-full border border-neutral-200 bg-neutral-100 text-[11px] font-bold text-neutral-800`}
    >
      {avatarUrl && !imageFailed ? (
        <img
          key={avatarUrl}
          src={avatarUrl}
          alt={`${fullName}'s profile`}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => {
            console.info("[AppHeader] Profile avatar loaded.");
          }}
          onError={(event) => {
            console.error(
              "[AppHeader] Unable to load profile avatar.",
              {
                url: event.currentTarget.src,
              }
            );

            setImageFailed(true);
          }}
          className="absolute inset-0 size-full rounded-full object-cover"
        />
      ) : (
        <span className="flex size-full items-center justify-center">
          {initials}
        </span>
      )}
    </span>
  );
}

export default function AppHeader({
  fullName,
  email,
  avatarUrl,
}: AppHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const pageTitle =
    pageTitles[pathname] ||
    Object.entries(pageTitles).find(([path]) =>
      pathname.startsWith(`${path}/`)
    )?.[1] ||
    "ReceiptScan AI";

  const displayName = fullName?.trim() || "My account";
  const displayEmail = email?.trim() || "ReceiptScan AI account";

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    function handleOutsideClick(event: PointerEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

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
      console.error("[AppHeader] Logout error:", error);

      toast.error("Something went wrong while signing out.", {
        id: toastId,
      });
    } finally {
      setLoggingOut(false);
      setMenuOpen(false);
    }
  }

  return (
    <header className="flex h-[68px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">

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
      <div
        ref={menuRef}
        className="relative flex shrink-0 items-center gap-2"
      >

        {/* User details */}
        <div className="hidden min-w-0 text-right sm:block">
          <p className="max-w-[170px] truncate text-xs font-semibold text-neutral-900">
            {displayName}
          </p>

          <p className="mt-0.5 max-w-[170px] truncate text-[10px] text-neutral-400">
            {displayEmail}
          </p>
        </div>

        {/* Avatar button */}
        <button
          type="button"
          onClick={() => setMenuOpen((value) => !value)}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          aria-label="Open account menu"
          className={`flex items-center gap-2 rounded-2xl border bg-white p-1.5 transition-all duration-200 active:scale-[0.97] ${
            menuOpen
              ? "border-neutral-400 shadow-sm"
              : "border-neutral-200 hover:border-neutral-400 hover:bg-neutral-50"
          }`}
        >
          <ProfileAvatar
            avatarUrl={avatarUrl}
            fullName={displayName}
          />

          <ChevronDown
            size={14}
            className={`mr-1 text-neutral-400 transition-transform duration-200 ${
              menuOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* Dropdown */}
        {menuOpen && (
          <div
            role="menu"
            aria-label="Account menu"
            className="absolute right-0 top-[calc(100%+12px)] z-[60] w-[270px] origin-top-right animate-[dashboard-enter_180ms_ease_both] rounded-2xl border border-neutral-200 bg-white p-2 shadow-[0_15px_45px_rgba(0,0,0,0.13)]"
          >

            {/* Account information */}
            <div className="flex items-center gap-3 border-b border-neutral-100 px-3 py-3">
              <ProfileAvatar
                avatarUrl={avatarUrl}
                fullName={displayName}
                size="size-11"
              />

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-neutral-900">
                  {displayName}
                </p>

                <p className="mt-1 truncate text-[10px] text-neutral-400">
                  {displayEmail}
                </p>

                <p className="mt-1 text-[9px] font-semibold uppercase tracking-wider text-neutral-400">
                  Personal account
                </p>
              </div>
            </div>

            {/* Profile */}
            <Link
              href="/users/profile"
              role="menuitem"
              onClick={() => setMenuOpen(false)}
              className="mt-2 flex min-h-11 items-center gap-3 rounded-xl px-3 py-3 text-xs font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-950"
            >
              <UserRound size={16} />
              My profile
            </Link>

            {/* Settings */}
            <Link
              href="/users/profile"
              role="menuitem"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-3 text-xs font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-950"
            >
              <Settings size={16} />
              Account settings
            </Link>

            <div className="my-2 border-t border-neutral-100" />

            {/* Logout */}
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-3 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loggingOut ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <LogOut size={16} />
              )}

              {loggingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
