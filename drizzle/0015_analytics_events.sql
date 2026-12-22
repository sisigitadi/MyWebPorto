CREATE TABLE IF NOT EXISTS "analytics_events" (
	"id" text PRIMARY KEY NOT NULL,
	"event_type" text NOT NULL,
	"section" text NOT NULL,
	"item_slug" text,
	"item_label" text,
	"source_path" text NOT NULL,
	"target" text,
	"visitor_class" text DEFAULT 'unknown' NOT NULL,
	"ip_hash" text NOT NULL,
	"user_agent" text,
	"asn" text,
	"network" text,
	"country" text,
	"city" text,
	"is_bot" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "analytics_events_created_at_idx" ON "analytics_events" USING btree ("created_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "analytics_events_section_item_idx" ON "analytics_events" USING btree ("section","item_slug");
--> statement-breakpoint
ALTER TABLE "analytics_events" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
