CREATE TABLE "categories" (
	"id" text PRIMARY KEY NOT NULL,
	"kind" text NOT NULL,
	"name" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "geo_object_categories" (
	"geo_object_id" text NOT NULL,
	"category_id" text NOT NULL,
	CONSTRAINT "geo_object_categories_geo_object_id_category_id_pk" PRIMARY KEY("geo_object_id","category_id")
);
--> statement-breakpoint
CREATE TABLE "geo_objects" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"geometry" jsonb NOT NULL
);
--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "geo_object_id" text;--> statement-breakpoint
ALTER TABLE "geo_object_categories" ADD CONSTRAINT "geo_object_categories_geo_object_id_geo_objects_id_fk" FOREIGN KEY ("geo_object_id") REFERENCES "public"."geo_objects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "geo_object_categories" ADD CONSTRAINT "geo_object_categories_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "geo_object_categories_category_idx" ON "geo_object_categories" USING btree ("category_id");--> statement-breakpoint
ALTER TABLE "questions" ADD CONSTRAINT "questions_geo_object_id_geo_objects_id_fk" FOREIGN KEY ("geo_object_id") REFERENCES "public"."geo_objects"("id") ON DELETE no action ON UPDATE no action;