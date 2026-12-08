ALTER TABLE "business_profiles"
ADD COLUMN "included_services" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];