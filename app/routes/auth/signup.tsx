import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { IconLogin2 } from "@tabler/icons-react";
import {
  data,
  Link,
  redirect,
  useFetcher,
  useLoaderData,
  useSearchParams,
} from "react-router";
import type { Route } from "./+types/signup";
import { FieldError } from "~/components/ui/field";
import { getSafeNextPath, getVercelAppOrigin } from "~/lib/url-helper";
import { supabaseContext } from "~/context/auth";
import { google_icon } from "~/components/google-icon";
import { Marker, MarkerContent } from "~/components/ui/marker";
import { getSupabaseBrowserClient } from "~/lib/supabase/client";
import { toast } from "~/components/ui/toast";

export async function loader({ context, request }: Route.LoaderArgs) {
  const supabase = context.get(supabaseContext);
  const origin = getVercelAppOrigin(request);

  const { data } = await supabase.auth.getClaims();
  if (data?.claims.sub) {
    //user is already authenticated
    return redirect("/");
  }

  return {
    origin,
  };
}

export async function action({ request, context }: Route.ActionArgs) {
  const supabase = context.get(supabaseContext);

  const url = new URL(request.url);

  const origin = getVercelAppOrigin(request);
  const next = getSafeNextPath(url.searchParams.get("next"));

  //form
  let formData = await request.formData();
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const confirm_password = formData.get("confirm_password") as string;

  const errors: Record<string, any> = {};

  if (!email.includes("@")) {
    errors.email = "Invalid email address";
  }

  if (password.length < 6) {
    errors.password = "Password should be at least 12 characters";
  }

  if (confirm_password !== password) {
    errors.confirm_password = "Password and confirm password does not match";
  }

  if (Object.keys(errors).length > 0) {
    return data({ errors }, { status: 400 });
  }

  const callbackUrl = new URL("/auth/callback", origin);
  callbackUrl.searchParams.set("next", next);

  const result = await supabase.auth.signUp({
    email: email,
    password: confirm_password,
    options: {
      emailRedirectTo: callbackUrl.toString(),
    },
  });

  if (result.error) {
    console.log(result.error.message);
    errors.auth = "Authentication Error, Please check credentials";
    return data({ errors }, { status: 400 });
  }

  return data({ success: true }, { status: 200 });
}

const SignUpPage = (_: Route.ComponentProps) => {
  const fetcher = useFetcher();
  const [search, __] = useSearchParams();
  const data = useLoaderData<typeof loader>();
  let errors = fetcher.data?.errors;

  async function useGoogleSignIn() {
    const client = getSupabaseBrowserClient();
    const callbackUrl = new URL("/auth/callback", data.origin);
    callbackUrl.searchParams.set("next", getSafeNextPath(search.get("next")));

    const {error} = await client.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: callbackUrl.toString(),
      },
    });

        
    if (error) {
      toast.add({
        title: "Authentication Error",
      });
      return;
    }

    return;
  }

  return (
    <>
      <div className="flex w-full max-w-sm min-w-sm flex-col items-center gap-y-4 rounded-md border border-muted bg-background px-6 py-8 shadow-lg shadow-primary/10">
        <h1 className="text-xl font-bold">Register Now</h1>
        <p className="text-muted-foreground text-center text-xs">
          Access features that are beyond you access
        </p>
        <fetcher.Form method="post" className="space-y-2">
          <Button
            className={"w-full h-12"}
            variant={"outline"}
            type="button"
            onClick={() => useGoogleSignIn()}
          >
            {google_icon} Google
          </Button>
          <Marker variant={"separator"}>
            <MarkerContent>or</MarkerContent>
          </Marker>
          <Input
            type="email"
            placeholder="Email"
            className="h-12 px-6"
            required
            name="email"
          />
          {errors?.email && <FieldError>{errors.email}</FieldError>}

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
            Sign Up <IconLogin2 className="size-4" />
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

export default SignUpPage;
