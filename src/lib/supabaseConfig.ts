type PublicSupabaseInputs = {
  target?: string;
  url?: string;
  anonKey?: string;
  previewUrl?: string;
  previewAnonKey?: string;
};

/** Select one namespace. Missing Preview values never use the default credentials. */
export function selectPublicSupabaseConfig(input: PublicSupabaseInputs) {
  const preview = input.target === "preview";
  return {
    preview,
    url: preview ? input.previewUrl : input.url,
    anonKey: preview ? input.previewAnonKey : input.anonKey,
  };
}

export function getPublicSupabaseConfig() {
  // Explicit references are required for Next.js to inline browser configuration.
  return selectPublicSupabaseConfig({
    target: process.env.NEXT_PUBLIC_SUPABASE_TARGET,
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    previewUrl: process.env.NEXT_PUBLIC_SUPABASE_PREVIEW_URL,
    previewAnonKey: process.env.NEXT_PUBLIC_SUPABASE_PREVIEW_ANON_KEY,
  });
}
