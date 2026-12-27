ALTER TABLE "quiz_players" ADD COLUMN "user_id" uuid;--> statement-breakpoint
ALTER TABLE "quizzes" ADD COLUMN "challenge_id" uuid;--> statement-breakpoint
ALTER TABLE "quiz_players" ADD CONSTRAINT "quiz_players_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quizzes" ADD CONSTRAINT "quizzes_challenge_id_challenges_id_fk" FOREIGN KEY ("challenge_id") REFERENCES "public"."challenges"("id") ON DELETE set null ON UPDATE no action;