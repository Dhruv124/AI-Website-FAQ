import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { v4 as uuidv4 } from "uuid";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

let cachedClient: SupabaseClient | null = null;

function getSupabase() {
  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error("Supabase environment variables are not set");
  }

  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  return cachedClient;
}

export type EmbeddingRecord = {
  id: string;
  url: string;
  content: string;
  embedding: number[];
};

export async function upsertEmbeddings(
  url: string,
  payload: Array<{ content: string; embedding: number[] }>
) {
  const supabase = getSupabase();
  if (payload.length === 0) {
    return { inserted: 0 };
  }

  const rows = payload.map((item) => ({
    id: uuidv4(),
    url,
    content: item.content,
    embedding: item.embedding,
  }));

  const { error } = await supabase.from("embeddings").upsert(rows);

  if (error) {
    throw new Error(`Failed to save embeddings: ${error.message}`);
  }

  return { inserted: rows.length };
}

export async function deleteEmbeddings(url?: string) {
  const supabase = getSupabase();
  const query = supabase.from("embeddings");
  if (url) {
    const { error } = await query.delete().eq("url", url);
    if (error) {
      throw new Error(`Failed to delete embeddings: ${error.message}`);
    }
    return;
  }

  const { error } = await query.delete().neq("id", "");
  if (error) {
    throw new Error(`Failed to delete embeddings: ${error.message}`);
  }
}

export type MatchResult = {
  id: string;
  url: string;
  content: string;
  similarity: number;
};

export async function searchSimilarChunks(
  embedding: number[],
  matchCount = 5,
  matchThreshold = 0.7,
  url?: string
) {
  const supabase = getSupabase();
  const { data, error } = await supabase.rpc("match_vectors", {
    query_embedding: embedding,
    match_count: matchCount,
    match_threshold: matchThreshold,
    filter_url: url ?? null,
  });

  if (error) {
    throw new Error(`Vector search failed: ${error.message}`);
  }

  return (data ?? []) as MatchResult[];
}

