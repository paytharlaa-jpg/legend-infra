import "server-only";
import { publicClient } from "./supabase";
import { seedFaqs, seedPosts, seedProjects, seedReviews, seedServices } from "./seed";
import type { Faq, Post, Project, Review, Service } from "./types";

async function list<T>(table: string, fallback: T[], order: string, ascending = true, filter?: [string, unknown]): Promise<T[]> {
  const sb = publicClient();
  if (!sb) return fallback;
  let q = sb.from(table).select("*").order(order, { ascending });
  if (filter) q = q.eq(filter[0], filter[1]);
  const { data, error } = await q;
  if (error || !data) {
    console.error(`[data] ${table}:`, error?.message);
    return fallback;
  }
  return data as T[];
}

export const getProjects = () => list<Project>("projects", seedProjects, "sort");
export const getServices = () => list<Service>("services", seedServices, "sort");
export const getReviews = () => list<Review>("reviews", seedReviews, "sort");
export const getFaqs = () => list<Faq>("faqs", seedFaqs, "sort");
export const getPosts = () =>
  list<Post>("posts", seedPosts.filter((p) => p.published), "published_at", false, ["published", true]);

export async function getService(slug: string) {
  return (await getServices()).find((s) => s.slug === slug) ?? null;
}
export async function getPost(slug: string) {
  return (await getPosts()).find((p) => p.slug === slug) ?? null;
}
