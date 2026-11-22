
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Check,
  CircleUserRound,
  ImagePlus,
  LoaderCircle,
  Mail,
  Pencil,
  Save,
  ShieldCheck,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";

import {
  removeProfileAvatar,
  updateProfile,
} from "@/app/users/profile/actions";

import { optimizeProfileImage } from "@/lib/image/optimize-profile-image";

type Profile = {
  id: string;
  email: string;
  full_name: string;
  avatar_path: string | null;
  avatar_url: string | null;
  joined_label: string;
};

type Props = {
  initialProfile: Profile;
};

function getInitials(name: string, email: string) {
  const value = name.trim() || email.trim();

  if (!value) return "U";

  return value
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function ProfileClient({ initialProfile }: Props) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState(initialProfile.full_name);
  const [savedName, setSavedName] = useState(initialProfile.full_name);

  const [avatarUrl, setAvatarUrl] = useState(
    initialProfile.avatar_url
  );

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [editing, setEditing] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (!avatarFile) {
      setPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(avatarFile);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [avatarFile]);

  async function handleImageChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    setOptimizing(true);

    try {
      const optimized = await optimizeProfileImage(file);

      setAvatarFile(optimized);
      setImageError(false);
      setEditing(true);

      toast.success("Image optimized and ready to upload.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to optimize the image."
      );
    } finally {
      setOptimizing(false);
    }
  }

  async function handleSave() {
    const name = fullName.trim();

    if (!name || name.length > 80) {
      toast.error("Please enter a valid name.");
      return;
    }

    setSaving(true);

    try {
      const formData = new FormData();

      formData.set("full_name", name);

      if (avatarFile) {
        formData.set("avatar", avatarFile);
      }

      const result = await updateProfile(formData);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      const updatedName = result.profile?.full_name ?? name;

      setFullName(updatedName);
      setSavedName(updatedName);
      setAvatarUrl(result.profile?.avatar_url ?? null);
      setAvatarFile(null);
      setImageError(false);
      setEditing(false);

      toast.success(result.message);

      router.refresh();
    } catch {
      toast.error("Something went wrong while saving your profile.");
    } finally {
      setSaving(false);
    }
  }

  async function handleRemoveAvatar() {
    if (!avatarUrl && !avatarFile) return;

    setRemoving(true);

    try {
      const result = await removeProfileAvatar();

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      setAvatarUrl(null);
      setAvatarFile(null);
      setImageError(false);

      toast.success(result.message);

      router.refresh();
    } catch {
      toast.error("Unable to remove your profile image.");
    } finally {
      setRemoving(false);
    }
  }

  function handleCancel() {
    setFullName(savedName);
    setAvatarFile(null);
    setEditing(false);
    setImageError(false);
  }

  const displayedAvatar = previewUrl || avatarUrl;
  const hasAvatar = Boolean(displayedAvatar) && !imageError;

  const busy = saving || removing || optimizing;

  return (
    <main className="mx-auto w-full max-w-5xl space-y-7 pb-28">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-400">
            <UserRound size={14} />
            Account management
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
            My profile
          </h1>

          <p className="mt-2 text-sm leading-6 text-neutral-500">
            Manage your personal information and account details.
          </p>
        </div>

        {!editing ? (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-neutral-950 px-5 text-xs font-bold text-white transition hover:bg-neutral-800"
          >
            <Pencil size={15} />
            Edit profile
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleCancel}
              disabled={busy}
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-neutral-200 px-4 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50"
            >
              <X size={15} />
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={busy}
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-neutral-950 px-5 text-xs font-bold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <LoaderCircle size={15} className="animate-spin" />
              ) : (
                <Save size={15} />
              )}
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        )}
      </header>

      <section className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
        <div className="border-b border-neutral-100 bg-neutral-50/70 p-5 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative mx-auto sm:mx-0">
              <div className="flex size-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-neutral-200 text-2xl font-bold text-neutral-600 shadow-md sm:size-28">
                {hasAvatar ? (
                  <img
                    src={displayedAvatar!}
                    alt="Profile picture"
                    className="size-full object-cover"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <span>
                    {getInitials(fullName, initialProfile.email)}
                  </span>
                )}
              </div>

              <span className="absolute bottom-0 right-0 flex size-8 items-center justify-center rounded-full border-[3px] border-white bg-neutral-950 text-white">
                <Camera size={13} />
              </span>
            </div>

            <div className="min-w-0 flex-1 text-center sm:text-left">
              <h2 className="truncate text-lg font-bold text-neutral-950">
                {fullName || "Your name"}
              </h2>

              <p className="mt-1 truncate text-xs text-neutral-500">
                {initialProfile.email}
              </p>

              <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-[10px] font-semibold text-neutral-600">
                  <ShieldCheck size={12} />
                  Protected account
                </span>

                <span className="rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-[10px] font-semibold text-neutral-600">
                  Member since {initialProfile.joined_label}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div>
            <h3 className="text-xs font-bold text-neutral-900">
              Profile picture
            </h3>

            <p className="mt-1 text-[11px] leading-5 text-neutral-500">
              JPG, PNG or WebP. Automatically optimized to 512px WebP.
            </p>

            {avatarFile && (
              <p className="mt-1 text-[10px] font-medium text-emerald-700">
                Optimized image ready to save.
              </p>
            )}

            {optimizing && (
              <p className="mt-1 text-[10px] text-neutral-500">
                Optimizing image...
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={busy}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-neutral-200 px-4 text-[11px] font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50 sm:flex-none"
            >
              {optimizing ? (
                <LoaderCircle size={15} className="animate-spin" />
              ) : (
                <ImagePlus size={15} />
              )}
              {avatarUrl || avatarFile ? "Change photo" : "Upload photo"}
            </button>

            {(avatarUrl || avatarFile) && (
              <button
                type="button"
                onClick={handleRemoveAvatar}
                disabled={busy}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-100 px-4 text-[11px] font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                {removing ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <Trash2 size={15} />
                )}
                Remove
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
            <CircleUserRound size={19} />
          </span>

          <div>
            <h2 className="text-sm font-bold text-neutral-950">
              Personal information
            </h2>

            <p className="mt-1 text-[11px] text-neutral-500">
              Your basic account information.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="profile-name"
              className="text-[11px] font-semibold text-neutral-700"
            >
              Full name
            </label>

            <input
              id="profile-name"
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              disabled={!editing || busy}
              maxLength={80}
              placeholder="Enter your full name"
              className="h-12 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-950 disabled:bg-neutral-50 disabled:text-neutral-500"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="profile-email"
              className="text-[11px] font-semibold text-neutral-700"
            >
              Email address
            </label>

            <div className="relative">
              <Mail
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
              />

              <input
                id="profile-email"
                type="email"
                value={initialProfile.email}
                readOnly
                className="h-12 w-full rounded-xl border border-neutral-200 bg-neutral-50 pl-11 pr-4 text-sm text-neutral-500 outline-none"
              />
            </div>

            <p className="text-[10px] text-neutral-400">
              Your email is managed by your authentication account.
            </p>
          </div>
        </div>

        {editing && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-neutral-200 bg-neutral-50 p-3">
            <Check size={14} className="mt-0.5 shrink-0 text-neutral-600" />

            <p className="text-[10px] leading-5 text-neutral-600">
              Your changes will only be saved after selecting Save changes.
            </p>
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-7">
        <h2 className="text-sm font-bold text-neutral-950">
          Account information
        </h2>

        <div className="mt-5 divide-y divide-neutral-100">
          <div className="flex items-center justify-between gap-3 py-4">
            <span className="text-xs text-neutral-500">
              Account status
            </span>

            <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <span className="size-2 rounded-full bg-emerald-500" />
              Active
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 py-4">
            <span className="text-xs text-neutral-500">
              Account creation
            </span>

            <span className="text-right text-xs font-semibold text-neutral-900">
              {initialProfile.joined_label}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 py-4">
            <span className="text-xs text-neutral-500">
              Account email
            </span>

            <span className="max-w-[60%] truncate text-right text-xs font-semibold text-neutral-900">
              {initialProfile.email}
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}
