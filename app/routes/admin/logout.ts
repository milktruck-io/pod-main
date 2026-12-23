import { redirect } from "react-router";
import { signOut } from "~/features/admin/session.server";
import type { Route } from "./+types/logout";

// Signing out is a POST, so a link or image can't trigger it.
export const loader = () => redirect("/admin/leads");

export const action = ({ request }: Route.ActionArgs) => signOut(request);
