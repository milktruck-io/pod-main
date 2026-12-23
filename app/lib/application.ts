/* The creator application's shape and vocabulary — shared by the form, the
   route action and the API client, so none of the three can drift. */

/** Mirrors the columns `POST /api/v1/creators` accepts — snake_case, like the API. */
export type CreatorApplication = {
  name: string;
  email: string;
  channel_name: string;
  platform: string;
  audience_size: string;
  genre: string;
  pitch: string;
};

export type FieldErrors = Partial<Record<keyof CreatorApplication, string>>;

export type ApplicationResult =
  | { ok: true; email: string }
  | { ok: false; errors: FieldErrors; message?: string; values: CreatorApplication };

export const EMPTY_APPLICATION: CreatorApplication = {
  name: "",
  email: "",
  channel_name: "",
  platform: "",
  audience_size: "",
  genre: "",
  pitch: "",
};

/* The option lists the form offers. They are mirrored by `Creator::PLATFORMS`
   and `Creator::NICHES` in pod-api and served from /api/v1/metadata for
   surfaces that need them at runtime; this page keeps its own copy so the
   marketing site renders with the API unreachable. Nothing in the API
   validates inclusion, so the two drifting costs an odd-looking record, never
   a rejected application. Add options in both places. */
export const PLATFORMS = ["YouTube", "Podcast", "Both"];

export const NICHES = [
  "Business",
  "Entrepreneurship",
  "Marketing",
  "Startups",
  "Technology",
  "AI & Machine Learning",
  "Crypto & Web3",
  "Investing",
  "Personal Finance",
  "Real Estate",
  "Health & Wellness",
  "Fitness",
  "Mental Health",
  "Education",
  "Science",
  "History",
  "Philosophy",
  "Self-Improvement",
  "Comedy",
  "True Crime",
  "News & Current Events",
  "Society & Culture",
  "Sports",
  "Film & TV",
  "Music",
  "Gaming",
  "Books & Literature",
  "Food & Cooking",
  "Travel",
  "Interview / Long-form",
  "Storytelling",
  "Other",
];
