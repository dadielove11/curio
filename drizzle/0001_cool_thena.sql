ALTER TABLE "entries" ADD COLUMN "kind" text DEFAULT 'text' NOT NULL;
--> statement-breakpoint
UPDATE "entries" SET "kind" = 'image' WHERE "image" IS NOT NULL AND "kind" = 'text';