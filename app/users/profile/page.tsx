
import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { getProfileForUser } from "./data";

import ProfileClient from "@/components/users/profile/profile-client";
import ProfileSkeleton from "@/components/users/profile/profile-skeleton";

export const metadata: Metadata = {
  title: "My Profile",
  description: "Manage your ReceiptScan AI account and personal information.",
  robots: {
    index: false,
    follow: false,
  },
};

const BUCKET = "profile-avatars";

async function ProfileContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/auth/login");
  }

  const { profile, error } = await getProfileForUser(user.id);

  if (error) {
    console.error("[Profile] Query error:", error);
  }

  const avatarPath = profile?.avatar_url ?? null;

  let avatarUrl: string | null = null;

  if (avatarPath?.startsWith(`${user.id}/`)) {
    const { data } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(avatarPath);

    avatarUrl = data.publicUrl;
  } else if (avatarPath?.startsWith("https://")) {
    avatarUrl = avatarPath;
  }

  const fullName =
    profile?.full_name ??
    (typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : "");

  const createdAt = profile?.created_at ?? user.created_at;

  const parsedDate = new Date(createdAt);

  const joinedLabel = Number.isNaN(parsedDate.getTime())
    ? "Unavailable"
    : new Intl.DateTimeFormat("en-PH", {
        month: "long",
        year: "numeric",
        timeZone: "Asia/Manila",
      }).format(parsedDate);

  return (
    <ProfileClient
      initialProfile={{
        id: user.id,
        email: profile?.email ?? user.email ?? "",
        full_name: fullName,
        avatar_path: avatarPath,
        avatar_url: avatarUrl,
        joined_label: joinedLabel,
      }}
    />
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <ProfileContent />
    </Suspense>
  );
}
