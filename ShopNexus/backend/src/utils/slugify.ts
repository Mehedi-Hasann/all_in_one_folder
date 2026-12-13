export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function generateUniqueSlug(
  baseText: string,
  exists: (slug: string) => Promise<boolean>
): Promise<string> {
  const base = slugify(baseText) || "item";
  let slug = base;
  let counter = 0;

  while (await exists(slug)) {
    counter += 1;
    slug = `${base}-${counter}`;
  }

  return slug;
}
