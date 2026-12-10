import { redirect } from "react-router";
import type { MiddlewareFunction } from "react-router";

import { authContext, supabaseContext, type AuthUser } from "~/context/auth";

export const authMiddleware: MiddlewareFunction<Response> = async (
  { context },
  next,
) => {
  const supabase = context.get(supabaseContext);

  const { data, error } = await supabase.auth.getClaims();

  const claims = data?.claims as ClaimsObject;
  const userId = claims?.sub;

  if (error || typeof userId !== "string") {
    throw redirect("/auth/signin");
  }

  const user: AuthUser = {
    id: claims.sub,
    email: claims.email!,
    role: claims.user_role,
    username:
      claims?.user_metadata?.fullname ??
      claims?.user_metadata?.name ??
      claims?.user_metadata?.email,
  };

  // Retrieve the user's assigned role from PostgreSQL.
  // const { data: profile, error: profileError } = await supabase
  //   .from("user_roles")
  //   .select("id, username, role")
  //   .eq("user_id", Number(userId) as any)
  //   .maybeSingle();

  // if (profileError || !profile) {
  //   console.log(profileError)
  //   throw redirect(
  //     `/auth/error?code=403&error=${encodeURIComponent("Unauthorized access to resources")}`,
  //   );
  // }


  context.set(authContext, user);

  return next();
};
