-- Baseline for the existing EOHub schema. Existing databases should mark this migration as applied.
-- Fresh databases run this migration to create the full schema.

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'PARTNER', 'VENDOR', 'ADMIN');

-- CreateEnum
CREATE TYPE "LegalType" AS ENUM ('PERORANGAN', 'CV', 'PT', 'LAINNYA');

-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');

-- CreateEnum
CREATE TYPE "PackageOrderStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED');

-- CreateEnum
CREATE TYPE "PackageOrderMessageKind" AS ENUM ('USER', 'SYSTEM');

-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('KTP', 'NIB', 'NPWP', 'SIUP', 'PORTFOLIO', 'DEED', 'COMPANY_AUTHORITY', 'HALAL_CERTIFICATE', 'HYGIENE_CERTIFICATE', 'SAFETY_CERTIFICATE', 'TECHNICAL_CERTIFICATE', 'BUILDING_FUNCTION_CERTIFICATE', 'OPERATING_PERMIT', 'PP23_TAX_LETTER', 'OTHER');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "business_profiles" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "business_name" TEXT NOT NULL,
    "business_category" TEXT NOT NULL,
    "custom_category" TEXT,
    "business_phone" TEXT,
    "country" TEXT NOT NULL DEFAULT 'Indonesia',
    "city" TEXT,
    "postal_code" TEXT,
    "business_address" TEXT,
    "website" TEXT,
    "price_range" TEXT,
    "referral_source" TEXT,
    "referral_detail" TEXT,
    "data_collection_consent" BOOLEAN NOT NULL DEFAULT false,
    "terms_accepted_at" TIMESTAMP(3),
    "marketing_opt_in" BOOLEAN NOT NULL DEFAULT false,
    "description" TEXT,
    "legal_type" "LegalType",
    "nib_number" TEXT,
    "npwp_number" TEXT,
    "verification_status" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
    "verified_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "business_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "business_documents" (
    "id" TEXT NOT NULL,
    "business_profile_id" TEXT NOT NULL,
    "document_type" "DocumentType" NOT NULL DEFAULT 'OTHER',
    "file_name" TEXT NOT NULL,
    "file_url" TEXT NOT NULL,
    "uploaded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "business_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vendor_packages" (
    "id" TEXT NOT NULL,
    "business_profile_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "contents" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "description" TEXT NOT NULL DEFAULT '',
    "price" INTEGER NOT NULL,
    "capacity" INTEGER NOT NULL DEFAULT 0,
    "thumbnail_url" TEXT,
    "supporting_image_urls" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "vendor_packages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "package_orders" (
    "id" TEXT NOT NULL,
    "client_id" TEXT NOT NULL,
    "vendor_profile_id" TEXT NOT NULL,
    "vendor_package_id" TEXT,
    "package_name" TEXT NOT NULL,
    "package_price" INTEGER NOT NULL,
    "event_name" TEXT NOT NULL,
    "event_type" TEXT NOT NULL,
    "event_date" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "guest_count" INTEGER NOT NULL,
    "note" TEXT NOT NULL DEFAULT '',
    "status" "PackageOrderStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "package_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "package_order_messages" (
    "id" TEXT NOT NULL,
    "order_id" TEXT NOT NULL,
    "sender_id" TEXT,
    "body" TEXT NOT NULL,
    "kind" "PackageOrderMessageKind" NOT NULL DEFAULT 'USER',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "package_order_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE UNIQUE INDEX "users_phone_key" ON "users"("phone");
CREATE UNIQUE INDEX "business_profiles_user_id_key" ON "business_profiles"("user_id");
CREATE INDEX "business_profiles_verification_status_idx" ON "business_profiles"("verification_status");
CREATE INDEX "business_documents_business_profile_id_idx" ON "business_documents"("business_profile_id");
CREATE INDEX "vendor_packages_business_profile_id_updated_at_idx" ON "vendor_packages"("business_profile_id", "updated_at");
CREATE INDEX "package_orders_client_id_created_at_idx" ON "package_orders"("client_id", "created_at");
CREATE INDEX "package_orders_vendor_profile_id_status_created_at_idx" ON "package_orders"("vendor_profile_id", "status", "created_at");
CREATE INDEX "package_orders_vendor_package_id_idx" ON "package_orders"("vendor_package_id");
CREATE INDEX "package_order_messages_order_id_created_at_idx" ON "package_order_messages"("order_id", "created_at");

-- AddForeignKey
ALTER TABLE "business_profiles" ADD CONSTRAINT "business_profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "business_documents" ADD CONSTRAINT "business_documents_business_profile_id_fkey" FOREIGN KEY ("business_profile_id") REFERENCES "business_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "vendor_packages" ADD CONSTRAINT "vendor_packages_business_profile_id_fkey" FOREIGN KEY ("business_profile_id") REFERENCES "business_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "package_orders" ADD CONSTRAINT "package_orders_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "package_orders" ADD CONSTRAINT "package_orders_vendor_profile_id_fkey" FOREIGN KEY ("vendor_profile_id") REFERENCES "business_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "package_orders" ADD CONSTRAINT "package_orders_vendor_package_id_fkey" FOREIGN KEY ("vendor_package_id") REFERENCES "vendor_packages"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "package_order_messages" ADD CONSTRAINT "package_order_messages_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "package_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "package_order_messages" ADD CONSTRAINT "package_order_messages_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
