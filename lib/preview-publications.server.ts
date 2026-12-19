import "server-only";

/** A read-only copy of published rows for isolated branch previews.
 * The production site always uses the database. Configured previews do too,
 * including when a query returns no rows or a publication is withdrawn.
 * Never substitute sample credentials for a missing server secret. */
export function usePreviewPublications() {
  const isolated = process.env.VERCEL_ENV === "preview" ||
    (process.env.NODE_ENV === "development" && !process.env.VERCEL_ENV);
  return isolated && (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY);
}

export async function previewPublications() {
  return (await import("./content/preview-publications.json")).default;
}
