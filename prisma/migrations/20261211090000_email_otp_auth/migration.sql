CREATE TYPE "AuthOtpPurpose" AS ENUM ('LOGIN', 'REGISTER');

CREATE TABLE "auth_otp_challenges" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "purpose" "AuthOtpPurpose" NOT NULL,
    "code_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "send_count" INTEGER NOT NULL DEFAULT 1,
    "window_started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_sent_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "consumed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auth_otp_challenges_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "auth_otp_challenges_user_id_key" ON "auth_otp_challenges"("user_id");
CREATE INDEX "auth_otp_challenges_expires_at_idx" ON "auth_otp_challenges"("expires_at");

ALTER TABLE "auth_otp_challenges"
ADD CONSTRAINT "auth_otp_challenges_user_id_fkey"
FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
