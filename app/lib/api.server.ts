/* POD API client for the marketing site.

   Unlike pod-advertiser and pod-creator, which call the API from the browser,
   this site submits from its own server (the route action). Two reasons: the
   API's CORS allowlist only carries the Vite dev origins, so a deployed
   pod-main could not reach it from the browser at all; and the application form
   is the only write this site makes, so there is nothing to gain from shipping
   an API address and a fetch layer to every visitor. */

import type { ApplicationResult, CreatorApplication, FieldErrors } from "./application";

const API_BASE: string = process.env.POD_API_URL ?? "http://localhost:3000";

/* Rails answers an invalid record with `full_messages` — "Email must be a full
   email address". Each one starts with the attribute's human name, which is how
   a message finds its way back to the field that produced it. */
const FIELD_BY_LABEL: Array<[string, keyof CreatorApplication]> = [
  ["Name", "name"],
  ["Email", "email"],
  ["Channel name", "channel_name"],
  ["Platform", "platform"],
  ["Audience size", "audience_size"],
  ["Genre", "genre"],
  ["Pitch", "pitch"],
];

function sortMessages(messages: string[]): { errors: FieldErrors; rest: string[] } {
  const errors: FieldErrors = {};
  const rest: string[] = [];

  for (const message of messages) {
    const match = FIELD_BY_LABEL.find(([label]) => message.startsWith(label + " "));
    if (!match) {
      rest.push(message);
      continue;
    }
    const [label, field] = match;
    // The field already carries its own label, so show only what is wrong with
    // it: "Email must be a full email address" → "Must be a full email address".
    if (!errors[field]) {
      const detail = message.slice(label.length + 1);
      errors[field] = detail.charAt(0).toUpperCase() + detail.slice(1);
    }
  }

  return { errors, rest };
}

/* A lost application is invisible from the outside: the visitor gets a polite
   line and leaves, and nothing about it reaches the logs. Record the shape of
   the failure — never the applicant's answers, which are personal and are
   already safe in pod-api when the write got that far. */
function logFailure(detail: string, extra?: unknown) {
  console.error("[apply] " + detail, extra ?? "");
}

/** Creates the creator record behind a completed application. */
export async function submitApplication(values: CreatorApplication): Promise<ApplicationResult> {
  let response: Response;
  try {
    response = await fetch(API_BASE + "/api/v1/creators", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ creator: values }),
    });
  } catch (error) {
    logFailure(`could not reach ${API_BASE}/api/v1/creators —`, error);
    return {
      ok: false,
      errors: {},
      message: "We couldn't reach POD just now. Try again in a moment.",
      values,
    };
  }

  if (response.ok) return { ok: true, email: values.email };

  let messages: string[] = [];
  let unreadable = false;
  try {
    const body = await response.json();
    if (Array.isArray(body?.messages)) messages = body.messages;
    else if (typeof body?.message === "string") messages = [body.message];
  } catch {
    /* non-JSON error body — a proxy's own page, most likely */
    unreadable = true;
  }

  const { errors, rest } = sortMessages(messages);
  const unplaced = rest.join(" ");
  const message =
    unplaced ||
    (Object.keys(errors).length
      ? undefined
      : "Something went wrong sending your application. Try again in a moment.");

  /* A rejection we could pin to a field is the form working as intended. One we
     could not is the API failing in a way this client does not understand, and
     is the case worth a line in the logs. */
  if (!Object.keys(errors).length) {
    logFailure(
      `${response.status} from pod-api:`,
      unreadable ? "(body was not JSON)" : messages.length ? messages : "(no messages)",
    );
  }

  return { ok: false, errors, message, values };
}
