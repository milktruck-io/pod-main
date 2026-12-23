import { startGoogle } from "~/features/admin/google.server";
import type { Route } from "./+types/google";

export const loader = ({ request }: Route.LoaderArgs) => startGoogle(request);
