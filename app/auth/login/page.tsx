
import type { Metadata } from "next";
import AuthForm from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Log In | ReceiptScan AI",
  description:
    "Access your ReceiptScan AI account to manage receipts and organize your expenses.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
