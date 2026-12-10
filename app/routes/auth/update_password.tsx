
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { data, Link, redirect, useFetcher } from "react-router";
import type { Route } from "./+types/signup";
import { FieldError } from "~/components/ui/field";
import { supabaseContext } from "~/context/auth";
import { getSafeNextPath, getVercelAppOrigin } from "~/lib/url-helper";

export async function loader({ request, context }: Route.LoaderArgs) {
  const supabase = context.get(supabaseContext);
  const url = new URL(request.url);

  const { data } = await supabase.auth.getClaims();
  if (data?.claims.sub) {
    //user is already authenticated
    return redirect(
      `/auth/signin?next=${encodeURIComponent(url.searchParams.get("next") ?? "/")}`,
    );
  }

  return null;
}

export async function action({ request, context }: Route.ActionArgs) {
  const supabase = context.get(supabaseContext);
  const url = new URL(request.url);

  const origin = getVercelAppOrigin(request);
  const next = getSafeNextPath(url.searchParams.get("next"), "/");

  let formData = await request.formData();
  const password = formData.get("password") as string;
  const confirm_password = formData.get("confirm_password") as string;

  const errors: Record<string, any> = {};

  if (password.length < 6) {
    errors.password = "Password should be at least 12 characters";
  }

  if (confirm_password !== password) {
    errors.confirm_password = "Password and confirm password does not match";
  }

  if (Object.keys(errors).length > 0) {
    return data({ errors }, { status: 400 });
  }

  const result = await supabase.auth.updateUser({
    password: confirm_password,
  });

  if (result.error) {
    console.log(result.error.message);
    errors.auth =
      "Authentication Error, Please check credentials" + result.error.message;
    return data({ errors }, { status: 400 });
  }

  return redirect(new URL(next, origin).toString());
}

const UpdatePassword = (_: Route.ComponentProps) => {
  const fetcher = useFetcher();
  let errors = fetcher.data?.errors;

  return (
    <>
      <div className="flex w-full max-w-sm min-w-sm flex-col items-center gap-y-4 rounded-md border border-muted bg-background px-6 py-8 shadow-lg shadow-primary/10">
        <h1 className="text-xl font-bold">Enter New Update</h1>
        <p className="text-muted-foreground text-center text-xs">
          Enter new password and continue
        </p>
        <fetcher.Form method="post" className="space-y-2">
          <Input
            type="password"
            placeholder="Password"
            className="h-12 px-6"
            required
            name="password"
            minLength={6}
          />
          {errors?.password && <FieldError>{errors.password}</FieldError>}
          <Input
            type="password"
            placeholder="Confirm Password"
            className="h-12 px-6"
            required
            minLength={6}
            name="confirm_password"
          />
          {errors?.confirm_password && (
            <FieldError>{errors.confirm_password}</FieldError>
          )}
          <Button type="submit" className="w-full h-12">
            Update
          </Button>
          {errors?.auth && (
            <em className="text-destructive text-xs text-center">
              {errors.auth}
            </em>
          )}
        </fetcher.Form>
      </div>
      <div className="flex justify-center gap-1 text-sm text-muted-foreground">
        <p>Already have account?</p>
        <Link
          to="/auth/signin"
          className="font-medium text-primary hover:underline"
        >
          Sign in
        </Link>
      </div>
    </>
  );
};

export default UpdatePassword;
