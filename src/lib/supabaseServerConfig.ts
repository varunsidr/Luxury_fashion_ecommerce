import { getPublicSupabaseConfig } from "./supabaseConfig";

/** Server imports only; service credentials must never enter the public config module. */
export function getSupabaseServiceRoleKey() {
  return getPublicSupabaseConfig().preview
    ? process.env.SUPABASE_PREVIEW_SERVICE_ROLE_KEY
    : process.env.SUPABASE_SERVICE_ROLE_KEY;
}
