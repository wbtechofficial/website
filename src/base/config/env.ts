import { z } from "zod";

if (typeof window !== "undefined") {
  throw new Error("Configuration cannot be loaded on the client side.");
}

const envSchema = z.object({
  APP_BASE_URL: z.string().url("APP_BASE_URL must be a valid URL"),
  SUPABASE_URL: z.string().url("SUPABASE_URL must be a valid URL"),
  SUPABASE_PUBLISHABLE_KEY: z
    .string()
    .min(1, "SUPABASE_PUBLISHABLE_KEY is required"),
  RESEND_KEY: z.string().min(1, "RESEND_KEY is required").optional(),
});

const parsed = envSchema.safeParse({
  APP_BASE_URL: process.env.APP_BASE_URL,
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY: process.env.SUPABASE_PUBLISHABLE_KEY,
  RESEND_KEY: process.env.RESEND_KEY,
});

if (!parsed.success) {
  console.error("❌ Invalid environment variables:", parsed.error.format());
  throw new Error(
    "Invalid environment variables configuration. Please check your .env file.",
  );
}

export const config = parsed.data;
