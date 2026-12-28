import type { Config } from "@react-router/dev/config";

export default {
  // Config options...
  // Server-side render by default, to enable SPA mode set this to `false`
  ssr: true,
  // Forms are only accepted from the site's own address. Fly ends TLS before
  // requests reach the server, so it sees http and can't match its own https
  // address: list every public hostname here, or forms on it fail with a 400.
  allowedActionOrigins: ["pod-main.fly.dev", "podcollective.app", "www.podcollective.app"],
} satisfies Config;
