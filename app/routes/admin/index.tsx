import { redirect } from "react-router";

// Leads is the only admin section so far.
export function loader() {
  return redirect("/admin/leads");
}
