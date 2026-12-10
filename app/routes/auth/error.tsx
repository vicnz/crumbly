import { Link, useNavigate, useSearchParams } from "react-router";
import type { Route } from "./+types/error";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "~/components/ui/empty";
import { Button } from "~/components/ui/button";
import { IconArrowLeft, IconHome2 } from "@tabler/icons-react";

export default function AuthError(props: Route.ComponentProps) {
  const [search, _] = useSearchParams();
  const navigate = useNavigate();

  const code = search.get("code");
  const error = search.get("error");

  return (
    <div className="h-screen w-screen grid place-items-center bg-destructive/5">
      <Empty>
        <EmptyHeader>
          <EmptyTitle className="text-destructive text-6xl">
            {code ?? "Auth Error"}!
          </EmptyTitle>
          <EmptyDescription>
            {error ?? "Authentication error occurred!"}
          </EmptyDescription>
          <EmptyContent>
            <div className="flex gap-2">
              <Button variant={"outline"} onClick={() => navigate(-1)}>
                <IconArrowLeft /> Go back
              </Button>
              <Button
                variant={"outline"}
                nativeButton={false}
                render={
                  <Link to="/" replace>
                    <IconHome2 /> Home
                  </Link>
                }
              />
            </div>
          </EmptyContent>
        </EmptyHeader>
      </Empty>
    </div>
  );
}
