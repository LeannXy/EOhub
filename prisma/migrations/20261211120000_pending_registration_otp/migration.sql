ALTER TABLE "auth_otp_challenges"
ADD COLUMN "email" TEXT,
ADD COLUMN "encrypted_payload" TEXT;

UPDATE "auth_otp_challenges" AS challenge
SET "email" = users."email"
FROM "users"
WHERE challenge."user_id" = users."id";

ALTER TABLE "auth_otp_challenges"
ALTER COLUMN "email" SET NOT NULL,
ALTER COLUMN "user_id" DROP NOT NULL;

CREATE INDEX "auth_otp_challenges_email_purpose_consumed_at_idx"
ON "auth_otp_challenges"("email", "purpose", "consumed_at");