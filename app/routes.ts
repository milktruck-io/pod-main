import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("signup", "routes/signup.tsx"),
  route("login", "routes/login.tsx"),
  // Google's OAuth round trip still lives under /admin: the callback URL is
  // registered with Google, so moving it is a change in two places, not one.
  route("admin/google", "routes/admin/google.ts"),
  route("admin/google/callback", "routes/admin/google-callback.ts"),
  route("admin/logout", "routes/admin/logout.ts"),
  route("admin/profile", "routes/admin/profile.ts"),
  route("admin/api/leads/*", "routes/admin/leads-api.ts"),
  route("admin", "routes/admin/layout.tsx", [
    index("routes/admin/index.tsx"),
    route("leads", "routes/admin/leads.tsx"),
  ]),
] satisfies RouteConfig;
