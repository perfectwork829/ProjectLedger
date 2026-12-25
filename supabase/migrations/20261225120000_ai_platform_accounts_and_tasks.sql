-- AI platform accounts, extra identity fields, and accepted AI platform tasks.

ALTER TABLE public.freelancing_accounts
  ADD COLUMN IF NOT EXISTS account_photo_url text,
  ADD COLUMN IF NOT EXISTS recovery_email text,
  ADD COLUMN IF NOT EXISTS ssn text,
  ADD COLUMN IF NOT EXISTS account_created_on date;

COMMENT ON COLUMN public.freelancing_accounts.account_photo_url IS
  'Profile / account photo URL for freelancer and AI platform accounts.';
COMMENT ON COLUMN public.freelancing_accounts.recovery_email IS
  'Recovery email for freelancer and AI platform accounts.';
COMMENT ON COLUMN public.freelancing_accounts.ssn IS
  'US Social Security Number when the account country is United States.';
COMMENT ON COLUMN public.freelancing_accounts.account_created_on IS
  'Date the account was opened on the platform (user-entered).';

ALTER TABLE public.payment_accounts
  ADD COLUMN IF NOT EXISTS account_created_on date;

COMMENT ON COLUMN public.payment_accounts.account_created_on IS
  'Date the payment account was opened (user-entered).';

ALTER TABLE public.task_pool_items
  ADD COLUMN IF NOT EXISTS work_kind text NOT NULL DEFAULT 'client',
  ADD COLUMN IF NOT EXISTS project_role text;

UPDATE public.task_pool_items
SET work_kind = 'client'
WHERE work_kind IS NULL OR btrim(work_kind) = '';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'task_pool_work_kind_check'
      AND conrelid = 'public.task_pool_items'::regclass
  ) THEN
    ALTER TABLE public.task_pool_items
      ADD CONSTRAINT task_pool_work_kind_check
      CHECK (work_kind IN ('client', 'ai_platform'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_task_pool_items_work_kind
  ON public.task_pool_items (work_kind);
CREATE INDEX IF NOT EXISTS idx_task_pool_items_project_role
  ON public.task_pool_items (project_role);

COMMENT ON COLUMN public.task_pool_items.work_kind IS
  'client = freelance/client delivery; ai_platform = accepted AI training platform task.';
COMMENT ON COLUMN public.task_pool_items.project_role IS
  'AI training domain/role (programming, law, chemistry, etc.).';
