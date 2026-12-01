import { getPublicSupabaseConfig } from "@/lib/supabaseConfig";
import { NextResponse } from 'next/server';

export async function GET() {
  const candidate = process.env.APP_REVISION?.trim() || process.env.VERCEL_GIT_COMMIT_SHA;
  const revision = /^[0-9a-f]{40}$/i.test(candidate ?? '') ? candidate : null;
  let catalogProject: string | null = null;
  try {
    const hostname = new URL(getPublicSupabaseConfig().url ?? '').hostname;
    if (/^[a-z0-9-]+\.supabase\.co$/.test(hostname) && !hostname.startsWith('your-project.')) catalogProject = hostname.split('.')[0];
  } catch { /* Missing public catalog configuration. */ }
  return NextResponse.json({ status: 'ok', time: new Date().toISOString(), revision,
    environment: process.env.APP_ENVIRONMENT === 'staging' ? 'staging' : process.env.NODE_ENV === 'production' ? 'production' : 'development', catalogProject },
    { headers: { 'Cache-Control': 'no-store' } });
}
