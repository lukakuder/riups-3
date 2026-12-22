CREATE TABLE "preset_categories" (
	"preset_id" text NOT NULL,
	"category_id" text NOT NULL,
	CONSTRAINT "preset_categories_preset_id_category_id_pk" PRIMARY KEY("preset_id","category_id")
);
--> statement-breakpoint
CREATE TABLE "presets" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"shown_by_default" boolean DEFAULT false NOT NULL,
	"kinds" text[] DEFAULT '{map}'::text[] NOT NULL,
	"icon" text DEFAULT '🗺️' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "preset_categories" ADD CONSTRAINT "preset_categories_preset_id_presets_id_fk" FOREIGN KEY ("preset_id") REFERENCES "public"."presets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "preset_categories" ADD CONSTRAINT "preset_categories_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "preset_categories_category_idx" ON "preset_categories" USING btree ("category_id");