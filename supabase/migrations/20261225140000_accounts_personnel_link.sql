-- Link every account to a personnel record, add Real resident role support,
-- and store person/profile fields used by freelancer and AI platform accounts.

ALTER TABLE public.freelancing_accounts
  ADD COLUMN IF NOT EXISTS personnel_id uuid REFERENCES public.personnel(id) ON DELETE RESTRICT,
  ADD COLUMN IF NOT EXISTS first_name text,
  ADD COLUMN IF NOT EXISTS last_name text,
  ADD COLUMN IF NOT EXISTS important_note text,
  ADD COLUMN IF NOT EXISTS resume_url text,
  ADD COLUMN IF NOT EXISTS linkedin_connection_status text,
  ADD COLUMN IF NOT EXISTS universities_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS work_history_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS project_history_json jsonb NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE public.payment_accounts
  ADD COLUMN IF NOT EXISTS personnel_id uuid REFERENCES public.personnel(id) ON DELETE RESTRICT;

CREATE INDEX IF NOT EXISTS idx_freelancing_accounts_personnel_id
  ON public.freelancing_accounts (personnel_id);
CREATE INDEX IF NOT EXISTS idx_payment_accounts_personnel_id
  ON public.payment_accounts (personnel_id);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'freelancing_accounts_linkedin_connection_status_check'
      AND conrelid = 'public.freelancing_accounts'::regclass
  ) THEN
    ALTER TABLE public.freelancing_accounts
      ADD CONSTRAINT freelancing_accounts_linkedin_connection_status_check
      CHECK (
        linkedin_connection_status IS NULL
        OR linkedin_connection_status IN ('connected', 'not_connected')
      );
  END IF;
END $$;

COMMENT ON COLUMN public.freelancing_accounts.personnel_id IS
  'Personnel record this account belongs to. Required for new accounts.';
COMMENT ON COLUMN public.payment_accounts.personnel_id IS
  'Personnel record this payment account belongs to. Required for new accounts.';
COMMENT ON COLUMN public.personnel.role IS
  'Personnel role: caller, developer_for_job, developer, broker, recruiter, friend, or real_resident.';
COMMENT ON COLUMN public.freelancing_accounts.linkedin_connection_status IS
  'Whether LinkedIn is connected on this platform account: connected or not_connected.';
COMMENT ON COLUMN public.freelancing_accounts.project_history_json IS
  'Finished projects on this platform account: [{ name, role, start_date, end_date, description }].';
