CREATE TABLE "explainimate"."quiz_attempt" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"question_id" text NOT NULL,
	"day" text NOT NULL,
	"at" timestamp with time zone NOT NULL,
	"correct" boolean NOT NULL,
	"confidence" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "explainimate"."quiz_record" (
	"user_id" uuid NOT NULL,
	"question_id" text NOT NULL,
	"concept_id" text NOT NULL,
	"domain" text NOT NULL,
	"box" smallint DEFAULT 0 NOT NULL,
	"due_day" text NOT NULL,
	"seen" integer DEFAULT 0 NOT NULL,
	"right_count" integer DEFAULT 0 NOT NULL,
	"wrong_count" integer DEFAULT 0 NOT NULL,
	"last_at" timestamp with time zone NOT NULL,
	"last_correct" boolean DEFAULT false NOT NULL,
	CONSTRAINT "quiz_record_user_id_question_id_pk" PRIMARY KEY("user_id","question_id")
);
--> statement-breakpoint
ALTER TABLE "explainimate"."quiz_attempt" ADD CONSTRAINT "quiz_attempt_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "explainimate"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "explainimate"."quiz_record" ADD CONSTRAINT "quiz_record_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "explainimate"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "quiz_attempt_user_day_idx" ON "explainimate"."quiz_attempt" USING btree ("user_id","day");--> statement-breakpoint
CREATE INDEX "quiz_record_due_idx" ON "explainimate"."quiz_record" USING btree ("user_id","due_day");--> statement-breakpoint
ALTER TABLE "explainimate"."quiz_record" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "explainimate"."quiz_attempt" ENABLE ROW LEVEL SECURITY;
