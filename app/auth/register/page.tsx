
import type { Metadata } from "next";
import AuthForm from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Create Account | ReceiptScan AI",
  description:
    "Create your ReceiptScan AI account and start managing your receipts and expenses.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
