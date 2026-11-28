import { seedFaqs, seedPosts, seedProjects, seedReviews, seedServices } from "@/lib/seed";

export type FieldType = "text" | "textarea" | "long" | "number" | "bool" | "image" | "images" | "list" | "select" | "date" | "slug";
export type Field = { key: string; label: string; type: FieldType; options?: string[]; from?: string; required?: boolean };
export type TableDef = {
  table: string;
  label: string;
  title: string; // field shown in list
  subtitle?: string;
  thumb?: string;
  order: { key: string; asc: boolean };
  fields: Field[];
  seed?: Record<string, unknown>[];
  readOnly?: boolean;
};

const strip = <T extends { id: string }>(rows: T[]) => rows.map(({ id: _id, ...rest }) => rest); // eslint-disable-line @typescript-eslint/no-unused-vars

export const TABLES: TableDef[] = [
  {
    table: "projects",
    label: "Gallery / Projects",
    title: "title",
    subtitle: "category",
    thumb: "cover_url",
    order: { key: "sort", asc: true },
    seed: strip(seedProjects),
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "slug", label: "URL slug", type: "slug", from: "title", required: true },
      { key: "category", label: "Category", type: "select", options: ["Residential", "Commercial", "Structure", "Interiors", "Turnkey"] },
      { key: "location", label: "Location", type: "text" },
      { key: "year", label: "Year", type: "text" },
      { key: "area", label: "Built-up area", type: "text" },
      { key: "summary", label: "Short description", type: "textarea" },
      { key: "cover_url", label: "Cover image", type: "image", required: true },
      { key: "images", label: "More photos", type: "images" },
      { key: "featured", label: "Show on home page", type: "bool" },
      { key: "sort", label: "Order (lower first)", type: "number" },
    ],
  },
  {
    table: "services",
    label: "Services",
    title: "title",
    subtitle: "tagline",
    thumb: "cover_url",
    order: { key: "sort", asc: true },
    seed: strip(seedServices),
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "slug", label: "URL slug", type: "slug", from: "title", required: true },
      { key: "tagline", label: "Tagline", type: "text" },
      { key: "summary", label: "Summary", type: "textarea" },
      { key: "body", label: "Details (blank line = new paragraph)", type: "long" },
      { key: "cover_url", label: "Cover image", type: "image" },
      { key: "features", label: "Features (one per line)", type: "list" },
      { key: "sort", label: "Order", type: "number" },
    ],
  },
  {
    table: "reviews",
    label: "Reviews",
    title: "name",
    subtitle: "role",
    order: { key: "sort", asc: true },
    seed: strip(seedReviews),
    fields: [
      { key: "name", label: "Client name", type: "text", required: true },
      { key: "role", label: "Role / project", type: "text" },
      { key: "quote", label: "Review", type: "textarea", required: true },
      { key: "rating", label: "Rating (1–5)", type: "number" },
      { key: "sort", label: "Order", type: "number" },
    ],
  },
  {
    table: "faqs",
    label: "FAQ",
    title: "question",
    order: { key: "sort", asc: true },
    seed: strip(seedFaqs),
    fields: [
      { key: "question", label: "Question", type: "text", required: true },
      { key: "answer", label: "Answer", type: "textarea", required: true },
      { key: "sort", label: "Order", type: "number" },
    ],
  },
  {
    table: "posts",
    label: "Blog",
    title: "title",
    subtitle: "published_at",
    thumb: "cover_url",
    order: { key: "published_at", asc: false },
    seed: strip(seedPosts),
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "slug", label: "URL slug", type: "slug", from: "title", required: true },
      { key: "excerpt", label: "Excerpt", type: "textarea" },
      { key: "body", label: "Article (blank line = new paragraph)", type: "long" },
      { key: "cover_url", label: "Cover image", type: "image" },
      { key: "published_at", label: "Publish date", type: "date" },
      { key: "published", label: "Published", type: "bool" },
    ],
  },
  {
    table: "enquiries",
    label: "Enquiries",
    title: "name",
    subtitle: "phone",
    order: { key: "created_at", asc: false },
    readOnly: true,
    fields: [
      { key: "name", label: "Name", type: "text" },
      { key: "phone", label: "Phone", type: "text" },
      { key: "email", label: "Email", type: "text" },
      { key: "service", label: "Service", type: "text" },
      { key: "message", label: "Message", type: "textarea" },
    ],
  },
];

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

export function blank(def: TableDef): Record<string, unknown> {
  const o: Record<string, unknown> = {};
  for (const f of def.fields) {
    o[f.key] =
      f.type === "bool" ? (f.key === "published" ? true : false)
      : f.type === "number" ? (f.key === "rating" ? 5 : 0)
      : f.type === "images" || f.type === "list" ? []
      : f.type === "select" ? f.options?.[0] ?? ""
      : f.type === "date" ? new Date().toISOString().slice(0, 10)
      : "";
  }
  return o;
}
