import { redirect } from "react-router";
import { saveProfile, type ProfileChanges } from "~/features/admin/session.server";
import type { Route } from "./+types/profile";

// Saves the profile panel's forms. It has no page of its own.
export const loader = () => redirect("/admin/leads");

const FIELDS = ["name", "email", "password", "current_password"] as const;

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const changes: ProfileChanges = {};
  for (const field of FIELDS) {
    const value = form.get(field);
    if (typeof value === "string") changes[field] = value;
  }
  return saveProfile(request, changes);
}
