import type { MiddlewareFunction } from "react-router";

import { authContext, type AppRole } from "~/context/auth";

export function requireRoles(
  allowedRoles: readonly AppRole[],
): MiddlewareFunction<Response> {
  return async ({ context }, next) => {
    const user = context.get(authContext);

    if (!user) {
      throw new Response("Unauthorized", {
        status: 401,
      });
    }

    if (!allowedRoles.includes(user.role)) {
      throw new Response("Forbidden", {
        status: 403,
      });
    }

    return next();
  };
}
