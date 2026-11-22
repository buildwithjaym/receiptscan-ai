
import "server-only";

import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type ProfileRecord = {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export const getProfileForUser = cache(
  async (userId: string) => {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("profiles")
      .select(
        "id, email, full_name, avatar_url, created_at, updated_at"
      )
      .eq("id", userId)
      .maybeSingle();

    return {
      profile: data as ProfileRecord | null,
      error: error?.message ?? null,
    };
  }
);
