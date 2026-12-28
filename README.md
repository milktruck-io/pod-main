# pod-main
React frontend for POD

## Admin area

`/admin` needs [pod-api](https://github.com/milktruck-io/pod-api) running. pod-main's server
calls it at `POD_API_URL`, which defaults to `http://localhost:3000` in development and must be
set in production.

Admins sign in with Google or a password. Google's keys are set on pod-api, not here (see its `docs/deploy.md`).
A new public hostname needs adding to `allowedActionOrigins` in `react-router.config.ts` and to Google's redirect URIs.

Admins are created in pod-api, not here:

```sh
EMAIL=you@example.com NAME="Your Name" bin/rails admins:save
```
