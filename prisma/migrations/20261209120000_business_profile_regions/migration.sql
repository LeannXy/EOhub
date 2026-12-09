ALTER TABLE "business_profiles"
ADD COLUMN "province_code" TEXT,
ADD COLUMN "province" TEXT,
ADD COLUMN "regency_code" TEXT,
ADD COLUMN "regency" TEXT,
ADD COLUMN "district_code" TEXT,
ADD COLUMN "district" TEXT;

CREATE INDEX "business_profiles_referral_source_idx"
ON "business_profiles"("referral_source");

CREATE INDEX "business_profiles_province_code_regency_code_district_code_idx"
ON "business_profiles"("province_code", "regency_code", "district_code");