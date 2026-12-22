CREATE TYPE "public"."challenge_question_type" AS ENUM('map_click', 'choice', 'text');--> statement-breakpoint
CREATE TABLE "challenge_question_accepted_answers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"question_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"value" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "challenge_question_options" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"question_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"value" text NOT NULL,
	"is_correct" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "challenge_questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"challenge_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"type" "challenge_question_type" NOT NULL,
	"prompt" text NOT NULL,
	"hint" text DEFAULT '' NOT NULL,
	"fact" text DEFAULT '' NOT NULL,
	"map_context_geo_object_id" text,
	"target_geo_object_id" text,
	"target_lng" double precision,
	"target_lat" double precision
);
--> statement-breakpoint
CREATE TABLE "challenges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid NOT NULL,
	"title" varchar(120) NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "challenge_question_accepted_answers" ADD CONSTRAINT "challenge_question_accepted_answers_question_id_challenge_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."challenge_questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "challenge_question_options" ADD CONSTRAINT "challenge_question_options_question_id_challenge_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."challenge_questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "challenge_questions" ADD CONSTRAINT "challenge_questions_challenge_id_challenges_id_fk" FOREIGN KEY ("challenge_id") REFERENCES "public"."challenges"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "challenge_questions" ADD CONSTRAINT "challenge_questions_map_context_geo_object_id_geo_objects_id_fk" FOREIGN KEY ("map_context_geo_object_id") REFERENCES "public"."geo_objects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "challenge_questions" ADD CONSTRAINT "challenge_questions_target_geo_object_id_geo_objects_id_fk" FOREIGN KEY ("target_geo_object_id") REFERENCES "public"."geo_objects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "challenges" ADD CONSTRAINT "challenges_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "challenge_question_answers_question_position_idx" ON "challenge_question_accepted_answers" USING btree ("question_id","position");--> statement-breakpoint
CREATE INDEX "challenge_question_answers_question_idx" ON "challenge_question_accepted_answers" USING btree ("question_id");--> statement-breakpoint
CREATE UNIQUE INDEX "challenge_question_options_question_position_idx" ON "challenge_question_options" USING btree ("question_id","position");--> statement-breakpoint
CREATE INDEX "challenge_question_options_question_idx" ON "challenge_question_options" USING btree ("question_id");--> statement-breakpoint
CREATE UNIQUE INDEX "challenge_questions_challenge_position_idx" ON "challenge_questions" USING btree ("challenge_id","position");--> statement-breakpoint
CREATE INDEX "challenge_questions_challenge_idx" ON "challenge_questions" USING btree ("challenge_id");--> statement-breakpoint
CREATE INDEX "challenges_owner_updated_idx" ON "challenges" USING btree ("owner_id","updated_at");