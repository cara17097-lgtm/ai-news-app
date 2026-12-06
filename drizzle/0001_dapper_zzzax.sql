ALTER TABLE "articles" ADD COLUMN "original_summary" text;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "updated_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "categories" ADD COLUMN "updated_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
CREATE INDEX "articles_user_published_idx" ON "articles" USING btree ("user_id","published_at" desc);--> statement-breakpoint
CREATE INDEX "articles_user_category_idx" ON "articles" USING btree ("user_id","category_id");--> statement-breakpoint
ALTER TABLE "categories" ADD CONSTRAINT "categories_user_name_unique" UNIQUE("user_id","name");