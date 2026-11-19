
import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import ScanClient from "@/components/users/scan/scan-client";

export const metadata: Metadata = {
  title: "Scan Receipt",
  description:
    "Capture, upload, review and organize your receipts with ReceiptScan AI.",
  robots: {
    index: false,
    follow: false,
  },
};

// Allow request-dependent rendering instead of Instant Navigation.
export const instant = false;

export default async function ScanPage() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/auth/login");
  }

  const { data: categories, error } = await supabase
    .from("categories")
    .select("id, name, icon")
    .or(`is_system.eq.true,user_id.eq.${user.id}`)
    .order("name", { ascending: true });

  if (error) {
    console.error("Scan categories error:", error.message);
  }

  return (
    <main className="mx-auto w-full max-w-[1440px]">
      <ScanClient categories={categories ?? []} />
    </main>
  );
}
