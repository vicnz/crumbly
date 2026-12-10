import { type EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "react-router";
import type { Route } from "./+types/callback";
import { supabaseContext } from "~/context/auth";

const emailOtpTypes = new Set<string>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

function isEmailOtpType(value: string | null): value is EmailOtpType {
  return value !== null && emailOtpTypes.has(value);
}

function getSafeNext(
  rawNext: string | null,
  origin: string,
  type: EmailOtpType | null,
): string {

  const fallback = type === "recovery" ? "/auth/update-password" : "/";
  if (!rawNext) {
    return fallback;
  }

  const target = URL.parse(rawNext, origin);
  if (!target || target.origin !== origin) {
    return fallback;
  }

  return `${target.pathname}${target.search}${target.hash}`;
}

function authenticationError(
  message = "Authentication Error Occurred",
  code = "400",
) {
  const query = new URLSearchParams({
    code,
    error: message,
  });

  return redirect(`/auth/error?${query}`);
}

export async function loader({ request, context }: Route.LoaderArgs) {
  const supabase = context.get(supabaseContext);
  const url = new URL(request.url);

  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  const parsedType = isEmailOtpType(type) ? type : null;
  const next = getSafeNext(
    url.searchParams.get("next"),
    url.origin,
    parsedType,
  );

  console.error("[/auth/callback] loader entered:", request.url, tokenHash, parsedType, next);

  let isRecovery = url.searchParams.get("flow") === "recovery";

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      return authenticationError(error.message);
    }
  } else if (tokenHash && parsedType) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: parsedType,
    });

    if (error) {
      return authenticationError(error.message);
    }

    isRecovery ||= parsedType === "recovery";
  } else {
    return authenticationError("Missing token_hash/type or authorization code");
  }

  if (isRecovery) {
    const updatePasswordUrl = new URL("/auth/update-password", url.origin);
    updatePasswordUrl.searchParams.set("next", next);
    return redirect(updatePasswordUrl.toString());
  }

  return redirect(next);
}
