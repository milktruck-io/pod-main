import { finishGoogle } from "~/features/admin/google.server";
import type { Route } from "./+types/google-callback";

// Google sends the browser back here.
export const loader = ({ request }: Route.LoaderArgs) => finishGoogle(request);
