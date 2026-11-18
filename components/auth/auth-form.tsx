
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  ShieldCheck,
} from "lucide-react";

type AuthFormProps = {
  mode: "login" | "register";
};

export default function AuthForm({ mode }: AuthFormProps) {
  const isRegister = mode === "register";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const password = String(data.get("password") || "");
    const confirmPassword = String(data.get("confirmPassword") || "");

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }

    if (isRegister && password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    toast.info("Authentication is not connected yet.");
  }

  function handleGoogle() {
    toast.info("Google authentication is coming soon.");
  }

  return (
    <main
      className={`relative isolate flex justify-center bg-white px-4 ${
        isRegister
          ? "min-h-svh items-start overflow-y-auto py-8 sm:items-center sm:py-10"
          : "h-svh items-center overflow-hidden py-3"
      }`}
    >
      {/* Subtle background grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 bg-[linear-gradient(to_right,#f1f1f1_1px,transparent_1px),linear-gradient(to_bottom,#f1f1f1_1px,transparent_1px)] bg-[size:42px_42px] opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_0%,transparent_80%)]"
      />

      {/* Ambient lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 -z-10 size-[380px] animate-[auth-light_9s_ease-in-out_infinite] rounded-full bg-neutral-200/50 blur-[110px] motion-reduce:animate-none"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -left-40 -z-10 size-[380px] animate-[auth-light_11s_ease-in-out_infinite] rounded-full bg-neutral-100 blur-[110px] motion-reduce:animate-none"
      />

      {/* Authentication container */}
      <div
        className={`my-auto w-full max-w-[420px] animate-[auth-enter_500ms_cubic-bezier(0.16,1,0.3,1)_both] motion-reduce:animate-none ${
          isRegister ? "my-0 sm:my-auto" : ""
        }`}
      >
        <section className="rounded-2xl border border-neutral-200/80 bg-white/90 p-5 shadow-[0_15px_55px_rgba(0,0,0,0.055)] backdrop-blur-2xl sm:p-9">

          {/* Heading */}
          <div className="mb-5 text-center sm:mb-7">
            <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-900 shadow-sm sm:mb-5 sm:size-12 sm:rounded-2xl">
              <LockKeyhole size={20} strokeWidth={1.8} />
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-[28px]">
              {isRegister ? "Create your account" : "Welcome back"}
            </h1>

            <p className="mt-1.5 text-xs leading-5 text-neutral-500 sm:mt-2 sm:text-sm sm:leading-6">
              {isRegister
                ? "Start organizing your receipts and expenses."
                : "Log in to your account to continue."}
            </p>
          </div>

          {/* Google sign-in */}
          <button
            type="button"
            onClick={handleGoogle}
            className="flex min-h-11 w-full items-center justify-center gap-3 rounded-xl border border-neutral-200 bg-white px-4 text-sm font-semibold text-neutral-800 transition-all duration-200 hover:border-neutral-400 hover:bg-neutral-50 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-2 sm:min-h-12"
          >
            <span className="text-lg font-bold">G</span>
            Continue with Google
          </button>

          {/* Divider */}
          <div className="my-4 flex items-center gap-4 sm:my-6">
            <div className="h-px flex-1 bg-neutral-200" />
            <span className="text-[10px] font-medium uppercase tracking-wider text-neutral-400">
              Or continue with email
            </span>
            <div className="h-px flex-1 bg-neutral-200" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-5">

            {/* Full name */}
            {isRegister && (
              <div className="space-y-1.5 sm:space-y-2">
                <label
                  htmlFor="fullName"
                  className="text-xs font-semibold text-neutral-800"
                >
                  Full name
                </label>

                <div className="flex min-h-11 items-center gap-3 rounded-xl border border-neutral-200 bg-white px-3.5 transition-all duration-200 focus-within:border-neutral-500 focus-within:ring-4 focus-within:ring-neutral-100 sm:min-h-12">
                  <UserRound size={17} className="shrink-0 text-neutral-400" />

                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                    className="h-full min-w-0 flex-1 bg-transparent py-2.5 text-sm text-neutral-950 outline-none placeholder:text-neutral-400"
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div className="space-y-1.5 sm:space-y-2">
              <label
                htmlFor="email"
                className="text-xs font-semibold text-neutral-800"
              >
                Email address
              </label>

              <div className="flex min-h-11 items-center gap-3 rounded-xl border border-neutral-200 bg-white px-3.5 transition-all duration-200 focus-within:border-neutral-500 focus-within:ring-4 focus-within:ring-neutral-100 sm:min-h-12">
                <Mail size={17} className="shrink-0 text-neutral-400" />

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@example.com"
                  autoComplete="email"
                  required
                  className="h-full min-w-0 flex-1 bg-transparent py-2.5 text-sm text-neutral-950 outline-none placeholder:text-neutral-400"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5 sm:space-y-2">
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="password"
                  className="text-xs font-semibold text-neutral-800"
                >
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

              <div className="flex min-h-11 items-center gap-3 rounded-xl border border-neutral-200 bg-white px-3.5 transition-all duration-200 focus-within:border-neutral-500 focus-within:ring-4 focus-within:ring-neutral-100 sm:min-h-12">
                <LockKeyhole
                  size={17}
                  className="shrink-0 text-neutral-400"
                />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  minLength={8}
                  required
                  className="h-full min-w-0 flex-1 bg-transparent py-2.5 text-sm text-neutral-950 outline-none placeholder:text-neutral-400"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="flex size-8 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Confirm password */}
            {isRegister && (
              <div className="space-y-1.5 sm:space-y-2">
                <label
                  htmlFor="confirmPassword"
                  className="text-xs font-semibold text-neutral-800"
                >
                  Confirm password
                </label>

                <div className="flex min-h-11 items-center gap-3 rounded-xl border border-neutral-200 bg-white px-3.5 transition-all duration-200 focus-within:border-neutral-500 focus-within:ring-4 focus-within:ring-neutral-100 sm:min-h-12">
                  <LockKeyhole
                    size={17}
                    className="shrink-0 text-neutral-400"
                  />

                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    className="h-full min-w-0 flex-1 bg-transparent py-2.5 text-sm text-neutral-950 outline-none placeholder:text-neutral-400"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((value) => !value)
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    aria-pressed={showConfirmPassword}
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Terms */}
            {isRegister && (
              <p className="text-[11px] leading-5 text-neutral-500">
                By creating an account, you agree to our{" "}
                <Link
                  href="/terms"
                  className="font-semibold text-neutral-900 underline underline-offset-4"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  className="font-semibold text-neutral-900 underline underline-offset-4"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-neutral-950 bg-neutral-950 px-5 text-sm font-semibold text-white shadow-[0_4px_12px_rgba(0,0,0,0.10)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-neutral-800 hover:shadow-lg active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500 focus-visible:ring-offset-2 sm:min-h-12"
            >
              {isRegister ? "Create account" : "Log in"}
              <ArrowRight size={17} />
            </button>
          </form>

          {/* Account switch */}
          <div className="mt-4 text-center text-xs text-neutral-500 sm:mt-7 sm:text-[13px]">
            {isRegister ? (
              <>
                Already have an account?{" "}
                <Link
                  href="/auth/login"
                  className="font-bold text-neutral-950 underline underline-offset-4 transition-colors hover:text-neutral-500"
                >
                  Log in
                </Link>
              </>
            ) : (
              <>
                Don&apos;t have an account?{" "}
                <Link
                  href="/auth/register"
                  className="font-bold text-neutral-950 underline underline-offset-4 transition-colors hover:text-neutral-500"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>

          {/* Security note: hidden on compact mobile login */}
          <div className="mt-5 hidden items-center justify-center gap-2 border-t border-neutral-100 pt-4 text-[11px] text-neutral-400 sm:flex">
            <ShieldCheck size={15} />
            <span>Your account security matters to us.</span>
          </div>
        </section>

        {/* Desktop footer */}
        <p className="mt-6 hidden text-center text-[11px] text-neutral-400 sm:block">
          © 2026 ReceiptScan AI. All rights reserved.
        </p>
      </div>
    </main>
  );
}
