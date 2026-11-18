
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");

  const next = requestUrl.searchParams.get("next");
  const destination = "/users/dashboard";

  const safeDestination =
    next === "/users/dashboard" ? next : destination;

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
      console.error("Authentication callback:", error.message);

      return NextResponse.redirect(
        new URL(
          "/auth/login?error=auth_callback_failed",
          requestUrl.origin
        )
      );
    }

    return NextResponse.redirect(
      new URL(safeDestination, requestUrl.origin)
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
