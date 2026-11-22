
"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const BUCKET = "profile-avatars";
const MAX_AVATAR_SIZE = 2 * 1024 * 1024;

export type ProfileActionResult = {
  success: boolean;
  message: string;
  profile?: {
    full_name: string;
    avatar_path: string | null;
    avatar_url: string | null;
  };
};

function getString(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function isOwnedPath(path: string | null, userId: string) {
  return Boolean(
    path &&
      path.startsWith(`${userId}/`) &&
      !path.includes("..")
  );
}

async function getAuthenticatedClient() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  return {
    supabase,
    user: error ? null : user,
  };
}

function getPublicAvatarUrl(
  supabase: Awaited<ReturnType<typeof createClient>>,
  path: string | null,
  userId: string
) {
  if (!isOwnedPath(path, userId)) {
    return null;
  }

  return supabase.storage
    .from(BUCKET)
    .getPublicUrl(path!)
    .data.publicUrl;
}

async function isValidWebp(file: File) {
  if (
    file.type !== "image/webp" ||
    file.size === 0 ||
    file.size > MAX_AVATAR_SIZE
  ) {
    return false;
  }

  const header = new Uint8Array(
    await file.slice(0, 12).arrayBuffer()
  );

  const signature = new TextDecoder().decode(header);

  return (
    signature.slice(0, 4) === "RIFF" &&
    signature.slice(8, 12) === "WEBP"
  );
}

export async function updateProfile(
  formData: FormData
): Promise<ProfileActionResult> {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return {
      success: false,
      message: "Your session has expired. Please log in again.",
    };
  }

  const fullName = getString(formData.get("full_name"));
  const avatarValue = formData.get("avatar");

  if (!fullName || fullName.length > 80) {
    return {
      success: false,
      message: "Please enter a valid name (maximum 80 characters).",
    };
  }

  if (
    avatarValue !== null &&
    !(avatarValue instanceof File)
  ) {
    return {
      success: false,
      message: "Invalid profile image.",
    };
  }

  const avatarFile =
    avatarValue instanceof File ? avatarValue : null;

  if (avatarFile && !(await isValidWebp(avatarFile))) {
    return {
      success: false,
      message: "Invalid WebP image. Maximum size is 2 MB.",
    };
  }

  const { data: currentProfile, error: profileError } =
    await supabase
      .from("profiles")
      .select("avatar_url")
      .eq("id", user.id)
      .maybeSingle();

  if (profileError || !currentProfile) {
    return {
      success: false,
      message: "Unable to find your profile. Please refresh.",
    };
  }

  const oldAvatarPath = currentProfile.avatar_url;
  let newAvatarPath: string | null = null;

  if (avatarFile) {
    newAvatarPath = `${user.id}/${crypto.randomUUID()}.webp`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(newAvatarPath, avatarFile, {
        contentType: "image/webp",
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      console.error(
        "[Profile] Avatar upload error:",
        uploadError.message
      );

      return {
        success: false,
        message: "Unable to upload your profile image.",
      };
    }
  }

  const finalAvatarPath = newAvatarPath ?? oldAvatarPath;

  const { data: updatedProfile, error: updateError } =
    await supabase
      .from("profiles")
      .update({
        full_name: fullName,
        avatar_url: finalAvatarPath,
      })
      .eq("id", user.id)
      .select("full_name, avatar_url")
      .maybeSingle();

  if (updateError || !updatedProfile) {
    if (newAvatarPath) {
      await supabase.storage
        .from(BUCKET)
        .remove([newAvatarPath]);
    }

    console.error(
      "[Profile] Database update error:",
      updateError?.message
    );

    return {
      success: false,
      message: "Unable to update your profile.",
    };
  }

  if (
    newAvatarPath &&
    isOwnedPath(oldAvatarPath, user.id)
  ) {
    const { error: deleteError } = await supabase.storage
      .from(BUCKET)
      .remove([oldAvatarPath!]);

    if (deleteError) {
      console.error(
        "[Profile] Old avatar cleanup error:",
        deleteError.message
      );
    }
  }

  const avatarUrl = getPublicAvatarUrl(
    supabase,
    updatedProfile.avatar_url,
    user.id
  );

  revalidatePath("/users/profile");

  return {
    success: true,
    message: "Your profile has been updated successfully.",
    profile: {
      full_name: updatedProfile.full_name,
      avatar_path: updatedProfile.avatar_url,
      avatar_url: avatarUrl,
    },
  };
}

export async function removeProfileAvatar(): Promise<ProfileActionResult> {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return {
      success: false,
      message: "Your session has expired. Please log in again.",
    };
  }

  const { data: currentProfile, error: profileError } =
    await supabase
      .from("profiles")
      .select("full_name, avatar_url")
      .eq("id", user.id)
      .maybeSingle();

  if (profileError || !currentProfile) {
    return {
      success: false,
      message: "Unable to find your profile.",
    };
  }

  const oldAvatarPath = currentProfile.avatar_url;

  const { data, error } = await supabase
    .from("profiles")
    .update({ avatar_url: null })
    .eq("id", user.id)
    .select("full_name, avatar_url")
    .maybeSingle();

  if (error || !data) {
    return {
      success: false,
      message: "Unable to remove your profile image.",
    };
  }

  if (isOwnedPath(oldAvatarPath, user.id)) {
    const { error: deleteError } = await supabase.storage
      .from(BUCKET)
      .remove([oldAvatarPath!]);

    if (deleteError) {
      console.error(
        "[Profile] Avatar deletion error:",
        deleteError.message
      );
    }
  }

  revalidatePath("/users/profile");

  return {
    success: true,
    message: "Profile image removed successfully.",
    profile: {
      full_name: data.full_name,
      avatar_path: null,
      avatar_url: null,
    },
  };
}
