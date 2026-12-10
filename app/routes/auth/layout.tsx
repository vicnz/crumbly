import { Link, Outlet } from "react-router";
import { cn } from "~/lib/utils";

export default function AuthLayout() {
  return (
    <section className={cn("h-screen bg-muted")}>
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-6 lg:justify-start">
          <Link to="/">
            <img
              src={"/logo-text.png"}
              alt={"App Logo"}
              title={"Crumbly App"}
              className="h-18 dark:invert"
            />
          </Link>
          <Outlet />
        </div>
      </div>
    </section>
  );
}
