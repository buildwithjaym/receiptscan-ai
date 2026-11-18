
import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

import AppHeader from "@/components/layout/app-header";
import AppSidebar from "@/components/layout/app-sidebar";
import MobileNavigation from "@/components/layout/mobile-navigation";

function UsersLayoutFallback() {
  return (
    <div className="min-h-svh bg-white">
      <div className="flex min-h-svh">
        <aside className="hidden w-[260px] border-r border-neutral-200 lg:block" />

        <div className="flex-1">
          <div className="h-[68px] border-b border-neutral-200" />

          <main className="space-y-5 p-5 sm:p-8">
            <div className="h-8 w-48 animate-pulse rounded-lg bg-neutral-100" />
            <div className="h-40 animate-pulse rounded-2xl bg-neutral-100" />
            <div className="grid grid-cols-2 gap-4">
              <div className="h-32 animate-pulse rounded-2xl bg-neutral-100" />
              <div className="h-32 animate-pulse rounded-2xl bg-neutral-100" />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

async function AuthenticatedUsersLayout({
  children,
}: {
  children: ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/auth/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", user.id)
    .maybeSingle();

  const fullName =
    profile?.full_name ||
    user.user_metadata?.full_name ||
    null;

  const email = profile?.email || user.email || null;

  return (
    <div className="min-h-svh bg-white text-neutral-950">
      <div className="flex min-h-svh">
        <aside className="sticky top-0 hidden h-svh w-[260px] shrink-0 border-r border-neutral-200 bg-white lg:block">
          <AppSidebar />
        </aside>

        <div className="flex min-h-svh min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-white/90 backdrop-blur-xl">
            <AppHeader
              fullName={fullName}
              email={email}
            />
          </header>

          <main className="min-w-0 flex-1 px-4 py-5 pb-32 sm:px-6 sm:py-7 sm:pb-32 lg:px-8 lg:py-8 lg:pb-8">
            <div className="mx-auto w-full max-w-[1440px]">
              {children}
            </div>
          </main>
        </div>
      </div>

      <MobileNavigation />
    </div>
  );
}

export default function UsersLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<UsersLayoutFallback />}>
      <AuthenticatedUsersLayout>
        {children}
      </AuthenticatedUsersLayout>
    </Suspense>
  );
}
