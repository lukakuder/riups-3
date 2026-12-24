CREATE TYPE "public"."quiz_question_kind" AS ENUM('map', 'choice', 'text', 'name');--> statement-breakpoint
CREATE TYPE "public"."quiz_status" AS ENUM('waiting', 'in_progress', 'completed');--> statement-breakpoint
CREATE TABLE "quiz_players" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"quiz_id" uuid NOT NULL,
	"name" text NOT NULL,
	"score" integer DEFAULT 0 NOT NULL,
	"correct_answers" integer DEFAULT 0 NOT NULL,
	"last_answered" integer DEFAULT -1 NOT NULL,
	"socket" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quiz_questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"quiz_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"kind" "quiz_question_kind" DEFAULT 'text' NOT NULL,
	"title" text DEFAULT '' NOT NULL,
	"prompt" text NOT NULL,
	"hint" text DEFAULT '' NOT NULL,
	"fact" text DEFAULT '' NOT NULL,
	"options" text[],
	"answer" text,
	"accepted_answers" text[],
	"geo_object_id" text,
	"map_context_geo_object_id" text,
	"target_lng" double precision,
	"target_lat" double precision,
	"country_id" integer,
	"available_time" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quizzes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" integer NOT NULL,
	"name" text NOT NULL,
	"subject" text NOT NULL,
	"grade" integer NOT NULL,
	"difficulty" integer NOT NULL,
	"question_number" integer NOT NULL,
	"status" "quiz_status" DEFAULT 'waiting' NOT NULL,
	"active_question" integer DEFAULT -1 NOT NULL,
	"correct_count" integer DEFAULT 0 NOT NULL,
	"quiz_starts_at" timestamp with time zone,
	"question_started_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "quiz_players" ADD CONSTRAINT "quiz_players_quiz_id_quizzes_id_fk" FOREIGN KEY ("quiz_id") REFERENCES "public"."quizzes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_questions" ADD CONSTRAINT "quiz_questions_quiz_id_quizzes_id_fk" FOREIGN KEY ("quiz_id") REFERENCES "public"."quizzes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_questions" ADD CONSTRAINT "quiz_questions_geo_object_id_geo_objects_id_fk" FOREIGN KEY ("geo_object_id") REFERENCES "public"."geo_objects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_questions" ADD CONSTRAINT "quiz_questions_map_context_geo_object_id_geo_objects_id_fk" FOREIGN KEY ("map_context_geo_object_id") REFERENCES "public"."geo_objects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_questions" ADD CONSTRAINT "quiz_questions_country_id_guess_countries_id_fk" FOREIGN KEY ("country_id") REFERENCES "public"."guess_countries"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "quiz_players_quiz_name_idx" ON "quiz_players" USING btree ("quiz_id","name");--> statement-breakpoint
CREATE UNIQUE INDEX "quiz_players_quiz_socket_idx" ON "quiz_players" USING btree ("quiz_id","socket");--> statement-breakpoint
CREATE UNIQUE INDEX "quiz_questions_quiz_position_idx" ON "quiz_questions" USING btree ("quiz_id","position");--> statement-breakpoint
CREATE INDEX "quizzes_code_status_idx" ON "quizzes" USING btree ("code","status");--> statement-breakpoint
CREATE UNIQUE INDEX "quizzes_active_code_idx" ON "quizzes" USING btree ("code") WHERE "quizzes"."status" <> 'completed';