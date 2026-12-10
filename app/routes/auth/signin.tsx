import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { IconLogin2 } from "@tabler/icons-react";
import {
  data,
  Form,
  Link,
  redirect,
  useFetcher,
  useLoaderData,
  useSearchParams,
} from "react-router";
import { type Route } from "./+types/signin";
import { getSafeNextPath, getVercelAppOrigin } from "~/lib/url-helper";
import { FieldError } from "~/components/ui/field";
import { supabaseContext } from "~/context/auth";
import { Marker, MarkerContent } from "~/components/ui/marker";
import { google_icon } from "~/components/google-icon";
import { getSupabaseBrowserClient } from "~/lib/supabase/client";
import { toast } from "~/components/ui/toast";

export async function loader({ context, request }: Route.LoaderArgs) {
  const supabase = context.get(supabaseContext);
  const origin = getVercelAppOrigin(request);

  const { data } = await supabase.auth.getClaims();
  if (data?.claims?.sub) {
    //use is already authenticated
    return redirect("/");
  }

  return {
    origin,
  };
}

export async function action({ request, context }: Route.ActionArgs) {
  const supabase = context.get(supabaseContext);

  const url = new URL(request.url);

  // const origin = getVercelAppOrigin(request);
  const next = getSafeNextPath(url.searchParams.get("next"));

  //form
  let formData = await request.formData();
  const email = String(formData.get("email"));
  const password = String(formData.get("password"));

  const errors: Record<string, any> = {};

  if (!email.includes("@")) {
    errors.email = "Invalid email address";
  }

  if (password.length < 6) {
    errors.password = "Password should be at least 12 characters";
  }

  if (Object.keys(errors).length > 0) {
    return data({ errors }, { status: 400 });
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: email,
    password: password,
  });

  if (error) {
    errors.auth = "Authentication error, please check your credentials";
    return data({ errors }, { status: 400 });
  }

  return redirect(next);
}

const SignInPage = (props: Route.ComponentProps) => {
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

    if(error){
      toast.add({
        title: "Authentication Error",
      })
      return;
    }

    return;
  }
  return (
    <>
      <div className="flex w-full max-w-sm min-w-sm flex-col items-center gap-y-4 rounded-md border border-muted bg-background px-6 py-8 shadow-lg shadow-primary/10">
        <h1 className="text-xl font-bold">Welcome Back</h1>
        <p className="text-muted-foreground text-center text-xs">
          Let&apos;s start the day with a bang!
        </p>
        <Form method="POST" className="space-y-2">
          <Button
            className={"w-full h-12"}
            variant={"outline"}
            onClick={() => useGoogleSignIn()}
            type="button"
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
          />
          {errors?.password && <FieldError>{errors.password}</FieldError>}
          <Button type="submit" className="w-full h-12">
            Sign In <IconLogin2 className="size-4" />
          </Button>
          {errors?.auth && <FieldError>{errors.auth}</FieldError>}
        </Form>
        <p className="text-center text-xs text-muted-foreground">
          Forgot your password?{" "}
          <Link
            to="/auth/reset-password"
            className="text-foreground hover:underline hover:underline-offset-1"
          >
            Reset password
          </Link>
        </p>
      </div>
      <div className="flex justify-center gap-1 text-sm text-muted-foreground">
        <p>Need an account?</p>
        <Link
          to="/auth/signup"
          className="font-medium text-primary hover:underline"
        >
          Sign up
        </Link>
      </div>
    </>
  );
};

export default SignInPage;
