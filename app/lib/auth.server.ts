import { redirect } from "react-router";

import { authContext, type AppRole } from "~/context/auth";

import type { RouterContextProvider } from "react-router";

export function hasRole(
  userRole: AppRole,
  allowedRoles: readonly AppRole[],
): boolean {
  return allowedRoles.includes(userRole);
}

export function assertRole(
  context: RouterContextProvider,
  allowedRoles: readonly AppRole[],
) {
  const user = context.get(authContext);

  if (!user) {
    throw redirect("/auth/signin");
  }

  if (!hasRole(user.role, allowedRoles)) {
    throw new Response("Forbidden", {
      status: 403,
    });
  }

  return user;
}
