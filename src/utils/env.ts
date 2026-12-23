import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    PROTECTED_PATHS: z.string().default(""),
    SUPABASE_SERVICE_ROLE_KEY: z.string().default(""),
    TMDB_ACCESS_TOKEN: z.string().default(""),
  },
  client: {
    NEXT_PUBLIC_SUPABASE_URL: z.url().or(z.literal("")).default(""),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().default(""),
    NEXT_PUBLIC_CAPTCHA_SITE_KEY: z.string().default(""),
    NEXT_PUBLIC_AVATAR_PROVIDER_URL: z.url().or(z.literal("")).default(""),
  },
  experimental__runtimeEnv: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_CAPTCHA_SITE_KEY: process.env.NEXT_PUBLIC_CAPTCHA_SITE_KEY,
    NEXT_PUBLIC_AVATAR_PROVIDER_URL: process.env.NEXT_PUBLIC_AVATAR_PROVIDER_URL,
  },
});

export const hasSupabaseConfig = Boolean(
  env.NEXT_PUBLIC_SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);
