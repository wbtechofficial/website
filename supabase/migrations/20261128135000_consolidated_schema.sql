-- ============================================================================
-- Consolidated Idempotent Schema Migration for westbengal.tech
-- Source: Extracted from supabase/migrations/20260910160343_baseline_schema.sql
--         and verified against application RPC/table usage.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Extensions, Custom Types, and Enums
-- ----------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- ----------------------------------------------------------------------------
-- 2. Tables, Constraints, and Foreign Keys
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  created_at timestamp with time zone NOT NULL DEFAULT timezone('utc'::text, now()),
  name character varying(50) NOT NULL,
  email character varying(255) NOT NULL,
  contact_number character varying(16) NOT NULL,
  profession character varying(50) NOT NULL,
  organisation_name character varying(100) NOT NULL,
  country_code text NOT NULL,
  CONSTRAINT profiles_pkey PRIMARY KEY (id),
  CONSTRAINT profiles_contact_number_key UNIQUE (contact_number),
  CONSTRAINT profiles_email_key UNIQUE (email),
  CONSTRAINT chk_name_length CHECK (char_length(name::text) >= 2),
  CONSTRAINT chk_contact_number CHECK (contact_number::text ~ '^\+[0-9]{8,15}$'::text),
  CONSTRAINT chk_profession CHECK (
    profession::text = ANY (
      ARRAY[
        'Working Professional'::character varying,
        'Student'::character varying
      ]::text[]
    )
  ),
  CONSTRAINT chk_organisation_name CHECK (char_length(organisation_name::text) >= 2),
  CONSTRAINT chk_country_code CHECK (country_code ~ '^[A-Z]{2}$'::text),
  CONSTRAINT chk_email_format CHECK (
    email::text ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'::text
  )
) TABLESPACE pg_default;

-- ----------------------------------------------------------------------------
-- 3. Indexes
-- ----------------------------------------------------------------------------
-- Note: profiles_pkey, profiles_email_key, and profiles_contact_number_key
-- automatically create unique B-tree indexes.
CREATE INDEX IF NOT EXISTS idx_profiles_created_at
  ON public.profiles (created_at DESC);

-- ----------------------------------------------------------------------------
-- 4. Stored Procedures and Postgres RPC Functions
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_registered_user_count()
RETURNS bigint
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT count(*)::bigint FROM public.profiles;
$$;

CREATE OR REPLACE FUNCTION public.check_profile_email_exists(check_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE email = check_email
  );
$$;

CREATE OR REPLACE FUNCTION public.check_profile_phone_exists(check_phone text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE contact_number = check_phone
  );
$$;

-- ----------------------------------------------------------------------------
-- 5. Triggers
-- ----------------------------------------------------------------------------
-- No custom triggers defined in the current schema.

-- ----------------------------------------------------------------------------
-- 6. Row-Level Security (RLS) Enablement & Policies
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public profile onboarding insert" ON public.profiles;
CREATE POLICY "Allow public profile onboarding insert"
  ON public.profiles
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public profile lookup for uniqueness and count" ON public.profiles;

-- ----------------------------------------------------------------------------
-- 7. Role Grants and Permissions
-- ----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

REVOKE SELECT ON TABLE public.profiles FROM anon, authenticated;
GRANT INSERT ON TABLE public.profiles TO anon, authenticated;
GRANT ALL ON TABLE public.profiles TO service_role;

REVOKE ALL ON FUNCTION public.get_registered_user_count() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.check_profile_email_exists(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.check_profile_phone_exists(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_registered_user_count() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.check_profile_email_exists(text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.check_profile_phone_exists(text) TO anon, authenticated, service_role;
