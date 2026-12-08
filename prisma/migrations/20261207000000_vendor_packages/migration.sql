CREATE TABLE "vendor_packages" (
    "id" TEXT NOT NULL,
    "business_profile_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "contents" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "description" TEXT NOT NULL DEFAULT '',
    "price" INTEGER NOT NULL,
    "thumbnail_url" TEXT,
    "supporting_image_urls" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vendor_packages_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "vendor_packages_business_profile_id_updated_at_idx"
    ON "vendor_packages"("business_profile_id", "updated_at");

ALTER TABLE "vendor_packages"
    ADD CONSTRAINT "vendor_packages_business_profile_id_fkey"
    FOREIGN KEY ("business_profile_id") REFERENCES "business_profiles"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;