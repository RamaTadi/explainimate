-- Defense in depth for Supabase: our tables live in the private `explainimate`
-- schema (not exposed by the Data API). We also enable RLS with NO policies, so
-- even if the schema were ever exposed, the anon/authenticated roles see nothing.
-- The app connects as the table owner, which bypasses RLS.
ALTER TABLE "explainimate"."users" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "explainimate"."credentials" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "explainimate"."sessions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "explainimate"."card_state" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "explainimate"."review_log" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "explainimate"."user_settings" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "explainimate"."lesson_progress" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "explainimate"."rate_limits" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
DO $$
DECLARE r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('REVOKE ALL ON SCHEMA explainimate FROM %I', r);
      EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA explainimate FROM %I', r);
    END IF;
  END LOOP;
END $$;
