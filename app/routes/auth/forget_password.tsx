
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { data, Form, Link, useFetcher } from "react-router";
import { type Route } from "./+types/signin";
import { getSafeNextPath, getVercelAppOrigin } from "~/lib/url-helper";
import { FieldError } from "~/components/ui/field";
import { supabaseContext } from "~/context/auth";

export async function action({ request, context }: Route.ActionArgs) {
  const supabase = context.get(supabaseContext);

  const url = new URL(request.url);

  const origin = getVercelAppOrigin(request);
  const next = getSafeNextPath(url.searchParams.get("next"));

  //form
  let formData = await request.formData();
  const email = String(formData.get("email"));

  const errors: Record<string, any> = {};

  if (!email.includes("@")) {
    errors.email = "Invalid email address";
  }

  if (Object.keys(errors).length > 0) {
    return data({ errors }, { status: 400 });
  }

  const callbackUrl = new URL("/auth/callback", origin);
  callbackUrl.searchParams.set("flow", "recovery");
  callbackUrl.searchParams.set("next", next);

  const result = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: callbackUrl.toString(),
  });

  if (result.error) {
    console.log(result.error);
    errors.auth = "Authentication error, please check your credentials";
    return data({ errors }, { status: 400 });
  }

  return {
    success: true,
  };
}

const ForgetPasswordPage = (props: Route.ComponentProps) => {
  const fetcher = useFetcher();
  let errors = fetcher.data?.errors;

  return (
    <>
      <div className="flex w-full max-w-sm min-w-sm flex-col items-center gap-y-4 rounded-md border border-muted bg-background px-6 py-8 shadow-lg shadow-primary/10">
        <h1 className="text-xl font-bold">Enter your email</h1>
        <p className="text-muted-foreground text-center text-xs">
          Send a request password reset email.
        </p>
        <Form method="POST" className="space-y-2">
          <Input
            type="email"
            placeholder="Email"
            className="h-12 px-6"
            required
            name="email"
          />
          {errors?.email && <FieldError>{errors.email}</FieldError>}
          <Button type="submit" className="w-full h-12">
            Reset
          </Button>
          {errors?.auth && <FieldError>{errors.auth}</FieldError>}
          {fetcher?.data?.success && (
            <span className="text-green-600 text-xs text-center">
              Please check your inbox for the password reset link
            </span>
          )}
        </Form>
      </div>
      <div className="flex justify-center gap-1 text-sm text-muted-foreground">
        <p>I know my password! </p>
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

export default ForgetPasswordPage;
