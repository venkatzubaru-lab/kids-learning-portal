const normalizeEnvValue = (value: string | undefined) => {
  const trimmed = value?.trim().replace(/^['"]|['"]$/g, "");
  return trimmed?.split(/\s+/)[0];
};

export const supabaseUrl = normalizeEnvValue(process.env.NEXT_PUBLIC_SUPABASE_URL);
export const supabaseAnonKey = normalizeEnvValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

const placeholderPattern = /your-|placeholder|example/i;

const hasConfiguredValue = (value: string | undefined) =>
  Boolean(value && value.trim().length > 0 && !placeholderPattern.test(value));

export const hasSupabaseEnv =
  hasConfiguredValue(supabaseUrl) &&
  hasConfiguredValue(supabaseAnonKey) &&
  Boolean(supabaseUrl?.startsWith("https://")) &&
  Boolean(supabaseAnonKey && !/\s/.test(supabaseAnonKey));

export const supabaseMissingConfigMessage =
  "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local, then restart the dev server.";

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
