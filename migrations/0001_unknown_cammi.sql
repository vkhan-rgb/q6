ALTER TABLE "qr_codes" ADD COLUMN "is_frozen" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "qr_codes" ADD COLUMN "frozen_at" timestamp;--> statement-breakpoint
ALTER TABLE "qr_codes" ADD COLUMN "unfreeze_at" timestamp;--> statement-breakpoint
ALTER TABLE "qr_codes" ADD COLUMN "freeze_reason" text DEFAULT 'automatic';--> statement-breakpoint
ALTER TABLE "qr_codes" ADD COLUMN "auto_freeze_enabled" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "qr_codes" ADD COLUMN "last_freeze_notification_sent" timestamp;