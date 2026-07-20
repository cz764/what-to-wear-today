import type { UserFormData } from "../data/types";

/** Format an ISO timestamp as a short, locale-aware date (e.g. "Jul 10"). */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

/**
 * Turn structured form answers into a human-readable context blurb that can
 * be appended to the user's free-text question before sending to the model.
 * Returns "" when nothing has been filled in.
 */
export function buildContextFromForm(form: UserFormData): string {
  const parts: string[] = [];

  const commute: string[] = form.commute.modes.map((mode) =>
    mode === "other" && form.commute.otherText ? form.commute.otherText : mode,
  );
  if (commute.length) parts.push(`Commute: ${commute.join(", ")}.`);

  if (form.dressCode) parts.push(`Dress code: ${form.dressCode}.`);

  if (form.personalStyle.length) {
    parts.push(`Style: ${form.personalStyle.join(", ")}.`);
  }

  const { tops, bottoms, shoes } = form.wardrobe;
  if (tops) parts.push(`Tops I own: ${tops}.`);
  if (bottoms) parts.push(`Bottoms I own: ${bottoms}.`);
  if (shoes) parts.push(`Shoes I own: ${shoes}.`);

  if (form.carryingHeavyBag !== null) {
    parts.push(
      form.carryingHeavyBag
        ? "Carrying a laptop / heavy backpack."
        : "Not carrying anything heavy.",
    );
  }

  if (form.weather.type) {
    const weather =
      form.weather.type === "other"
        ? form.weather.otherText
        : form.weather.type;
    if (weather) parts.push(`Weather: ${weather}.`);
  }

  return parts.join(" ");
}
