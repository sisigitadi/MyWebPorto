CREATE TABLE IF NOT EXISTS "certificates" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"title_en" text,
	"category" text DEFAULT 'competency' NOT NULL,
	"role" text,
	"role_en" text,
	"issuer" text NOT NULL,
	"issuer_en" text,
	"event_name" text,
	"event_name_en" text,
	"topic" text,
	"topic_en" text,
	"issued_date" text NOT NULL,
	"expiry_date" text,
	"credential_id" text,
	"show_credential_id" boolean DEFAULT false NOT NULL,
	"credential_url" text,
	"image_url" text,
	"description" text,
	"description_en" text,
	"featured" boolean DEFAULT false NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "certificates_slug_unique" UNIQUE("slug")
);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "certificates_slug_idx" ON "certificates" USING btree ("slug");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "certificates_published_idx" ON "certificates" USING btree ("published");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "certificates_category_idx" ON "certificates" USING btree ("category");--> statement-breakpoint
ALTER TABLE "certificates" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') AND EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated;
  END IF;
END $$;
