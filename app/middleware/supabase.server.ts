import {
  createServerClient,
  parseCookieHeader,
  serializeCookieHeader,
} from "@supabase/ssr";

import type { CookieOptions } from "@supabase/ssr";
import type { MiddlewareFunction } from "react-router";

import type { Database } from "@database-types";
import { supabaseContext } from "~/context/auth";

type PendingCookie = {
  name: string;
  value: string;
  options: CookieOptions;
};

export const supabaseMiddleware: MiddlewareFunction<Response> = async (
  { request, context },
  next,
) => {
  const pendingCookies: PendingCookie[] = [];
  const pendingHeaders: Record<string, string> = {};

  const supabase = createServerClient<Database>(
    import.meta.env.VITE_SUPABASE_URL!,
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return parseCookieHeader(request.headers.get("Cookie") ?? "");
        },

        setAll(cookies, headers) {
          pendingCookies.push(...cookies);

          Object.assign(pendingHeaders, headers);
        },
      },
    },
  );

  // Initialize session and trigger token refresh if necessary.
  await supabase.auth.getClaims();

  context.set(supabaseContext, supabase);

  const response = await next();

  // Persist updated cookies.
  for (const cookie of pendingCookies) {
    response.headers.append(
      "Set-Cookie",
      serializeCookieHeader(cookie.name, cookie.value, cookie.options),
    );
  }

  // Preserve Supabase cache-related headers.
  for (const [key, value] of Object.entries(pendingHeaders)) {
    response.headers.set(key, value);
  }

  return response;
};
