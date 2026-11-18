
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function getSafeDestination(
  requestedPath: string | null,
  origin: string
) {
  const fallback = "/users/dashboard";

  if (!requestedPath) return fallback;

  try {
    const destination = new URL(requestedPath, origin);

    if (
      destination.origin !== origin ||
      !destination.pathname.startsWith("/users/") ||
      destination.pathname.startsWith("//")
    ) {
      return fallback;
    }

    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return fallback;
  }
}

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);

  const code = requestUrl.searchParams.get("code");
  const next = getSafeDestination(
    requestUrl.searchParams.get("next"),
    requestUrl.origin
  );

  if (!code) {
    return NextResponse.redirect(
      new URL("/auth/login?error=missing_code", requestUrl.origin)
    );
  }

  try {
    const supabase = await createClient();

    const { error } =
      await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      console.error("Supabase callback error:", error.message);

      return NextResponse.redirect(
        new URL(
          "/auth/login?error=auth_callback_failed",
          requestUrl.origin
        )
      );
    }

    return NextResponse.redirect(
      new URL(next, requestUrl.origin)
    );
  } catch (error) {
    console.error("Callback processing failed:", error);

    return NextResponse.redirect(
      new URL(
        "/auth/login?error=auth_callback_failed",
        requestUrl.origin
      )
    );
  }
}
