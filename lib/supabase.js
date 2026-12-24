import { createClient } from "@supabase/supabase-js";

/**
 * Supabase client (browser-safe, uses the public anon key).
 * Until NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY are set in
 * .env.local, `supabase` is null and the app runs on its built-in seed data
 * + localStorage, so it works fully offline as a prototype.
 *
 * To go live: create a Supabase project, run supabase/schema.sql in the SQL
 * editor, copy your project URL + anon key into .env.local, and restart.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase = isSupabaseConfigured ? createClient(url, anonKey) : null;

/** Fetch public prayer requests from Supabase, mapped to the UI shape. */
export async function fetchRemoteRequests() {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("prayer_requests")
    .select("*")
    .eq("visibility", "public")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  return (data || []).map((r) => ({
    id: r.id,
    title: r.title,
    body: r.body,
    category: r.category,
    country: r.country || "",
    author: r.author_name || "Anonymous",
    praying: r.praying_count || 0,
    ts: new Date(r.created_at).getTime(),
    answered: r.status === "answered",
    remote: true,
  }));
}

/** Fetch testimonies from Supabase, mapped to the UI shape. */
export async function fetchRemoteTestimonies() {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("testimonies")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  return (data || []).map((t) => ({
    id: t.id,
    title: t.title,
    body: t.body,
    author: t.author_name || "Anonymous",
    celebrating: t.celebrating_count || 0,
    ts: new Date(t.created_at).getTime(),
    remote: true,
  }));
}
