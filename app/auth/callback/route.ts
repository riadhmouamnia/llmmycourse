import { createClient } from "@/lib/supabase/server";
import { validateRedirect } from "@/lib/supabase/middleware";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  // Validate redirect to prevent open redirect attacks
  const redirect = validateRedirect(requestUrl.searchParams.get("redirect"));
  const origin = requestUrl.origin;

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${origin}${redirect}`);
    }
  }

  // URL to redirect to after sign in process completes
  return NextResponse.redirect(`${origin}/login?error=auth_callback_error`);
}
