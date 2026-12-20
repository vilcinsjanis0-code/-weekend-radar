CREATE TABLE "catalog_targets" (
	"kind" text,
	"catalog_id" text,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "catalog_targets_pkey" PRIMARY KEY("kind","catalog_id"),
	CONSTRAINT "catalog_targets_kind_check" CHECK ("kind" = 'city_escape_destination')
);
--> statement-breakpoint
CREATE TABLE "click_events" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "click_events_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"placement_id" uuid NOT NULL,
	"clicked_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "offer_placements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"offer_id" uuid NOT NULL,
	"catalog_kind" text NOT NULL,
	"catalog_id" text NOT NULL,
	"active" boolean DEFAULT false NOT NULL,
	CONSTRAINT "offer_placements_target_offer_key" UNIQUE("catalog_kind","catalog_id","offer_id")
);
--> statement-breakpoint
CREATE TABLE "offers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"partner_id" uuid NOT NULL,
	"label" text NOT NULL,
	"target_url" text NOT NULL,
	"category" text NOT NULL,
	"source" text NOT NULL,
	"external_id" text,
	"valid_from" timestamp with time zone,
	"valid_to" timestamp with time zone,
	"active" boolean DEFAULT false NOT NULL,
	CONSTRAINT "offers_category_check" CHECK ("category" IN ('stay', 'activity', 'transport')),
	CONSTRAINT "offers_source_check" CHECK ("source" IN ('manual', 'api')),
	CONSTRAINT "offers_external_id_check" CHECK ("external_id" <> '' AND "external_id" !~ '^[[:space:]]|[[:space:]]$|[[:cntrl:]]'),
	CONSTRAINT "offers_validity_check" CHECK (("valid_from" IS NULL OR isfinite("valid_from"))
    AND ("valid_to" IS NULL OR isfinite("valid_to"))
    AND ("valid_from" IS NULL OR "valid_to" IS NULL OR "valid_from" < "valid_to")),
	CONSTRAINT "offers_target_url_check" CHECK ("target_url" COLLATE "C" ~* '^https://(?=[a-z0-9.-]{1,253}(:|[/?#]|$))(?![0-9.]+(:|[/?#]|$))([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?[.])+[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(:443)?([/?#]|$)'
    AND "target_url" !~ '[[:space:][:cntrl:]]' AND strpos("target_url", chr(92)) = 0)
);
--> statement-breakpoint
CREATE TABLE "partners" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"slug" text NOT NULL CONSTRAINT "partners_slug_key" UNIQUE,
	"name" text NOT NULL,
	"allowed_hosts" text[] NOT NULL,
	"active" boolean DEFAULT false NOT NULL,
	CONSTRAINT "partners_allowed_hosts_check" CHECK (cardinality("allowed_hosts") > 0
    AND array_to_json("allowed_hosts")::text COLLATE "C" ~ '^\["(?=[a-z0-9.-]{1,253}")(?![0-9.]+")([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?[.])+[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?"(,"(?=[a-z0-9.-]{1,253}")(?![0-9.]+")([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?[.])+[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?")*\]$')
);
--> statement-breakpoint
CREATE INDEX "click_events_placement_time_idx" ON "click_events" ("placement_id","clicked_at");--> statement-breakpoint
CREATE INDEX "click_events_time_idx" ON "click_events" ("clicked_at");--> statement-breakpoint
CREATE INDEX "offer_placements_offer_id_idx" ON "offer_placements" ("offer_id");--> statement-breakpoint
CREATE INDEX "offers_partner_id_idx" ON "offers" ("partner_id");--> statement-breakpoint
ALTER TABLE "click_events" ADD CONSTRAINT "click_events_placement_fk" FOREIGN KEY ("placement_id") REFERENCES "offer_placements"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;--> statement-breakpoint
ALTER TABLE "offer_placements" ADD CONSTRAINT "offer_placements_offer_fk" FOREIGN KEY ("offer_id") REFERENCES "offers"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;--> statement-breakpoint
ALTER TABLE "offer_placements" ADD CONSTRAINT "offer_placements_catalog_target_fk" FOREIGN KEY ("catalog_kind","catalog_id") REFERENCES "catalog_targets"("kind","catalog_id") ON DELETE RESTRICT ON UPDATE RESTRICT;--> statement-breakpoint
ALTER TABLE "offers" ADD CONSTRAINT "offers_partner_fk" FOREIGN KEY ("partner_id") REFERENCES "partners"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;