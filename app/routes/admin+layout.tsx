import { Outlet } from "react-router";
import type { Route } from "./+types/admin+layout";
import { authMiddleware } from "~/middleware/auth.server";
export const middleware: Route.MiddlewareFunction[] = [authMiddleware];

export default function AuthenticatedLayout() {
  return (
    <div className="dashboard-layout">
      <main>
        <Outlet />
      </main>
    </div>
  );
}
