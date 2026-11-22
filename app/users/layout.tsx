
import type { ReactNode } from "react";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

import AppHeader from "@/components/layout/app-header";
import AppSidebar from "@/components/layout/app-sidebar";
import MobileNavigation from "@/components/layout/mobile-navigation";

const PROFILE_BUCKET = "profile-avatars";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

/**
 * Convert a stored avatar reference into a public URL.
 *
 * Supported values:
 * - user-id/avatar.webp
 * - profile-avatars/user-id/avatar.webp
 * - Complete Supabase public URL
 * - Previous Supabase signed URL
 */
function getAvatarPublicUrl(
  supabase: SupabaseServerClient,
  avatarValue: string | null | undefined
): string | null {
  if (!avatarValue?.trim()) return null;

  const value = avatarValue.trim();

  // External URLs can be displayed directly.
  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);

      const marker = `/storage/v1/object/`;
      const markerIndex = url.pathname.indexOf(marker);

      // Convert previous signed/public Supabase URLs
      // into a fresh public bucket URL.
      if (markerIndex === -1) {
        return value;
      }

      const storagePath = url.pathname.slice(
        markerIndex + marker.length
      );

      const match = storagePath.match(
        /^(?:public|sign|authenticated)\/profile-avatars\/(.+)$/
      );

      if (!match?.[1]) return value;

      const objectPath = decodeURIComponent(match[1]);

      return supabase.storage
        .from(PROFILE_BUCKET)
        .getPublicUrl(objectPath).data.publicUrl;
    } catch (error) {
      console.error("[UsersLayout] Invalid avatar URL:", error);
      return null;
    }
  }

  let objectPath = value.replace(/^\/+/, "");

  // Support previously stored storage URL paths.
  const storageMarker = "/storage/v1/object/";
  const markerIndex = objectPath.indexOf(storageMarker);

  if (markerIndex !== -1) {
    const storagePath = objectPath.slice(
      markerIndex + storageMarker.length
    );

    const match = storagePath.match(
      /^(?:public|sign|authenticated)\/profile-avatars\/(.+)$/
    );

    if (match?.[1]) {
      objectPath = decodeURIComponent(match[1]);
    }
  }

  // Remove the bucket name if it is already included.
  if (objectPath.startsWith(`${PROFILE_BUCKET}/`)) {
    objectPath = objectPath.slice(
      PROFILE_BUCKET.length + 1
    );
  }

  if (!objectPath) return null;

  try {
    const { data } = supabase.storage
      .from(PROFILE_BUCKET)
      .getPublicUrl(objectPath);

    return data.publicUrl || null;
  } catch (error) {
    console.error(
      "[UsersLayout] Failed to generate avatar URL:",
      error
    );

    return null;
  }
}

function UsersLayoutFallback() {
  return (
    <div className="min-h-svh bg-white">
      <div className="flex min-h-svh">
        <aside className="hidden w-[260px] border-r border-neutral-200 lg:block" />

        <div className="min-w-0 flex-1">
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
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/auth/login");
  }

  const {
    data: profile,
    error: profileError,
  } = await supabase
    .from("profiles")
    .select("full_name, email, avatar_url")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error(
      "[UsersLayout] Profile retrieval failed:",
      profileError.message
    );
  }

  const fullName =
    profile?.full_name?.trim() ||
    user.user_metadata?.full_name ||
    null;

  const email =
    profile?.email ||
    user.email ||
    null;

  const avatarUrl = getAvatarPublicUrl(
    supabase,
    profile?.avatar_url
  );

  return (
    <div className="min-h-svh bg-white text-neutral-950">
      <div className="flex min-h-svh">

        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-svh w-[260px] shrink-0 border-r border-neutral-200 bg-white lg:block">
          <AppSidebar />
        </aside>

        <div className="flex min-h-svh min-w-0 flex-1 flex-col">

          {/* Application header */}
          <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-white/95 backdrop-blur-xl">
            <AppHeader
              fullName={fullName}
              email={email}
              avatarUrl={avatarUrl}
            />
          </header>

          {/* Main content */}
          <main className="min-w-0 flex-1 px-4 py-5 pb-32 sm:px-6 sm:py-7 sm:pb-32 lg:px-8 lg:py-8 lg:pb-8">
            <div className="mx-auto w-full max-w-[1440px]">
              {children}
            </div>
          </main>
        </div>
      </div>

      {/* Mobile navigation */}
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
