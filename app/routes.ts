import {
  type RouteConfig,
  index,
  layout,
  prefix,
  route,
} from "@react-router/dev/routes";

export default [
  index("routes/index.tsx"),
  ...prefix("auth", [
      layout("routes/auth/layout.tsx", [
      route("callback", "routes/auth/callback.ts"),
      route("signin", "routes/auth/signin.tsx"),
      route("signup", "routes/auth/signup.tsx"),
      route("reset-password", "routes/auth/forget_password.tsx"),
      route("update-password", "routes/auth/update_password.tsx"),
      route("success", "routes/auth/success.tsx"),
      route("error", "routes/auth/error.tsx"),
    ]),
  ]),
  layout("routes/admin+layout.tsx", [route("admin", "routes/admin+root.tsx")]),
  route("*", "routes/notfound.tsx"),
] satisfies RouteConfig;
