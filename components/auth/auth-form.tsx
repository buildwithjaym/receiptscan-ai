
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type AuthFormProps = {
  mode: "login" | "register";
};

const DASHBOARD_URL = "/users/dashboard";

function getCallbackUrl() {
  return `${window.location.origin}/auth/callback?next=${encodeURIComponent(
    DASHBOARD_URL
  )}`;
}

export default function AuthForm({ mode }: AuthFormProps) {
  const isRegister = mode === "register";
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    const form = event.currentTarget;
    const data = new FormData(form);

    const email = String(data.get("email") || "")
      .trim()
      .toLowerCase();

    const password = String(data.get("password") || "");
    const fullName = String(data.get("fullName") || "").trim();
    const confirmPassword = String(
      data.get("confirmPassword") || ""
    );

    if (!email) {
      toast.error("Email address is required.");
      return;
    }

    if (isRegister && !fullName) {
      toast.error("Full name is required.");
      return;
    }

    if (fullName.length > 100) {
      toast.error("Full name cannot exceed 100 characters.");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    if (isRegister && password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);

    const toastId = toast.loading(
      isRegister ? "Creating your account..." : "Signing you in..."
    );

    try {
      const supabase = createClient();

      if (isRegister) {
        const { data: result, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            },
            emailRedirectTo: getCallbackUrl(),
          },
        });

        if (error) {
          toast.error("Registration failed.", {
            id: toastId,
            description: error.message,
          });
          return;
        }

        if (result.session) {
          toast.success("Account created successfully!", {
            id: toastId,
            description: "Welcome to ReceiptScan AI.",
          });

          router.replace(DASHBOARD_URL);
          router.refresh();
          return;
        }

        toast.success("Verify your email address.", {
          id: toastId,
          description:
            "We've sent you a confirmation link. Open it to activate your account.",
          duration: 6000,
        });

        form.reset();
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        const message = error.message.toLowerCase();

        if (message.includes("email not confirmed")) {
          toast.error("Email verification required.", {
            id: toastId,
            description: "Please verify your email before signing in.",
          });
        } else if (message.includes("invalid login credentials")) {
          toast.error("Incorrect email or password.", {
            id: toastId,
          });
        } else {
          toast.error("Unable to sign in.", {
            id: toastId,
            description: error.message,
          });
        }

        return;
      }

      toast.success("Welcome back!", {
        id: toastId,
        description: "Opening your dashboard...",
      });

      router.replace(DASHBOARD_URL);
      router.refresh();
    } catch (error) {
      console.error("Authentication error:", error);

      toast.error("Something went wrong.", {
        id: toastId,
        description: "Please try again in a moment.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      className={`relative isolate flex justify-center bg-white px-4 ${
        isRegister
          ? "min-h-svh items-start overflow-y-auto py-8 sm:items-center sm:py-10"
          : "min-h-svh items-center overflow-hidden py-3"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 bg-[linear-gradient(to_right,#f1f1f1_1px,transparent_1px),linear-gradient(to_bottom,#f1f1f1_1px,transparent_1px)] bg-[size:42px_42px] opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_0%,transparent_80%)]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 -z-10 size-[380px] rounded-full bg-neutral-200/50 blur-[110px] animate-[auth-light_9s_ease-in-out_infinite] motion-reduce:animate-none"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -left-40 -z-10 size-[380px] rounded-full bg-neutral-100 blur-[110px] animate-[auth-light_11s_ease-in-out_infinite] motion-reduce:animate-none"
      />

      <div
        className={`my-auto w-full max-w-[420px] animate-[auth-enter_500ms_cubic-bezier(0.16,1,0.3,1)_both] motion-reduce:animate-none ${
          isRegister ? "my-0 sm:my-auto" : ""
        }`}
      >
        <section
          className="rounded-2xl border border-neutral-200/80 bg-white/95 p-5 shadow-[0_15px_55px_rgba(0,0,0,0.055)] backdrop-blur-2xl transition-shadow duration-500 hover:shadow-[0_20px_65px_rgba(0,0,0,0.085)] sm:p-9"
          aria-busy={loading}
        >
          <div className="mb-6 text-center sm:mb-8">
            <div className="mx-auto mb-4 flex size-11 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-900 shadow-sm transition-all duration-300 hover:scale-105 hover:bg-neutral-950 hover:text-white sm:size-12 sm:rounded-2xl">
              <LockKeyhole size={21} strokeWidth={1.8} />
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-[28px]">
              {isRegister ? "Create your account" : "Welcome back"}
            </h1>

            <p className="mt-2 text-xs leading-5 text-neutral-500 sm:text-sm sm:leading-6">
              {isRegister
                ? "Start organizing your receipts and expenses."
                : "Log in to your account to continue."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
            {isRegister && (
              <div className="space-y-2">
                <label htmlFor="fullName" className="text-xs font-semibold text-neutral-800">
                  Full name
                </label>

                <div className="flex min-h-12 items-center gap-3 rounded-xl border border-neutral-200 bg-white px-3.5 transition-all duration-200 focus-within:border-neutral-500 focus-within:ring-4 focus-within:ring-neutral-100">
                  <UserRound size={17} className="shrink-0 text-neutral-400" />

                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    autoComplete="name"
                    maxLength={100}
                    required
                    disabled={loading}
                    className="h-full min-w-0 flex-1 bg-transparent py-2.5 text-sm text-neutral-950 outline-none placeholder:text-neutral-400"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="email" className="text-xs font-semibold text-neutral-800">
                Email address
              </label>

              <div className="flex min-h-12 items-center gap-3 rounded-xl border border-neutral-200 bg-white px-3.5 transition-all duration-200 focus-within:border-neutral-500 focus-within:ring-4 focus-within:ring-neutral-100">
                <Mail size={17} className="shrink-0 text-neutral-400" />

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@example.com"
                  autoComplete="email"
                  required
                  disabled={loading}
                  className="h-full min-w-0 flex-1 bg-transparent py-2.5 text-sm text-neutral-950 outline-none placeholder:text-neutral-400"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="password" className="text-xs font-semibold text-neutral-800">
                  Password
                </label>

                {!isRegister && (
                  <Link
                    href="/auth/forgot-password"
                    className="text-[11px] font-medium text-neutral-500 transition-colors hover:text-black sm:text-xs"
                  >
                    Forgot password?
                  </Link>
                )}
              </div>

              <div className="flex min-h-12 items-center gap-3 rounded-xl border border-neutral-200 bg-white px-3.5 transition-all duration-200 focus-within:border-neutral-500 focus-within:ring-4 focus-within:ring-neutral-100">
                <LockKeyhole size={17} className="shrink-0 text-neutral-400" />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  minLength={8}
                  required
                  disabled={loading}
                  className="h-full min-w-0 flex-1 bg-transparent py-2.5 text-sm text-neutral-950 outline-none placeholder:text-neutral-400"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  disabled={loading}
                  className="flex size-9 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {isRegister && (
              <div className="space-y-2">
                <label htmlFor="confirmPassword" className="text-xs font-semibold text-neutral-800">
                  Confirm password
                </label>

                <div className="flex min-h-12 items-center gap-3 rounded-xl border border-neutral-200 bg-white px-3.5 transition-all duration-200 focus-within:border-neutral-500 focus-within:ring-4 focus-within:ring-neutral-100">
                  <LockKeyhole size={17} className="shrink-0 text-neutral-400" />

                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    disabled={loading}
                    className="h-full min-w-0 flex-1 bg-transparent py-2.5 text-sm text-neutral-950 outline-none placeholder:text-neutral-400"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((value) => !value)}
                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                    aria-pressed={showConfirmPassword}
                    disabled={loading}
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            )}

            {isRegister && (
              <p className="text-[11px] leading-5 text-neutral-500">
                By creating an account, you agree to our{" "}
                <Link href="/terms" className="font-semibold text-neutral-900 underline underline-offset-4">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="font-semibold text-neutral-900 underline underline-offset-4">
                  Privacy Policy
                </Link>.
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="group flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-neutral-950 bg-neutral-950 px-5 text-sm font-semibold text-white shadow-[0_4px_12px_rgba(0,0,0,0.10)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-neutral-800 hover:shadow-lg active:translate-y-0 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Please wait...
                </>
              ) : (
                <>
                  {isRegister ? "Create account" : "Log in"}
                  <ArrowRight
                    size={17}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-neutral-500 sm:mt-7 sm:text-[13px]">
            {isRegister ? (
              <>
                Already have an account?{" "}
                <Link href="/auth/login" className="font-bold text-neutral-950 underline underline-offset-4">
                  Log in
                </Link>
              </>
            ) : (
              <>
                Don&apos;t have an account?{" "}
                <Link href="/auth/register" className="font-bold text-neutral-950 underline underline-offset-4">
                  Sign up
                </Link>
              </>
            )}
          </div>

          <div className="mt-6 hidden items-center justify-center gap-2 border-t border-neutral-100 pt-4 text-[11px] text-neutral-400 sm:flex">
            <ShieldCheck size={15} />
            <span>Your account security matters to us.</span>
          </div>
        </section>

        <p className="mt-6 hidden text-center text-[11px] text-neutral-400 sm:block">
          © 2026 ReceiptScan AI. All rights reserved.
        </p>
      </div>
    </main>
  );
}
