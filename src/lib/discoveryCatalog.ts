import { getPublicSupabaseConfig } from "@/lib/supabaseConfig";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { beginDiagnostic } from "./diagnostics";
import { isSupabaseConfigured } from "./supabase";
import type { Product } from "./productTypes";

/** Public-only bounded read; never substitutes the bundled fallback catalog. */
export const discoveryProducts = cache(async (): Promise<Pick<Product, "id" | "category">[] | null> => {
  if (!isSupabaseConfigured) return null;
  const diagnostic = beginDiagnostic("catalog.lookup");
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const client = createClient(getPublicSupabaseConfig().url!, getPublicSupabaseConfig().anonKey!, { auth: { persistSession: false, autoRefreshToken: false } });
    const deadline = new Promise<never>((_, reject) => { timer = setTimeout(() => { controller.abort(); reject(new Error("deadline")); }, 8000); });
    const result = await Promise.race([client.from("products").select("id,category").order("id").limit(1000).abortSignal(controller.signal), deadline]);
    if (result.error) throw new Error("catalog unavailable");
    return result.data ?? [];
  } catch {
    diagnostic.finish(controller.signal.aborted ? "deadline" : "failed");
    return null;
  } finally { clearTimeout(timer); }
});
