CREATE TYPE "PartnerCollaborationStatus" AS ENUM ('PENDING', 'ACTIVE', 'REJECTED', 'TERMINATED');
CREATE TYPE "PartnerPackageInclusionStatus" AS ENUM ('PENDING', 'ACTIVE', 'REJECTED', 'REMOVED');

ALTER TABLE "vendor_packages"
ADD COLUMN "deposit_percentage" INTEGER NOT NULL DEFAULT 30;

ALTER TABLE "package_orders"
ADD COLUMN "deposit_amount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "vendor_base_price" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "vendor_deposit_amount" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE "partner_collaborations" (
    "id" TEXT NOT NULL,
    "requester_profile_id" TEXT NOT NULL,
    "invitee_profile_id" TEXT NOT NULL,
    "status" "PartnerCollaborationStatus" NOT NULL DEFAULT 'PENDING',
    "agreement_version" TEXT NOT NULL,
    "agreement_text" TEXT NOT NULL,
    "requester_accepted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "invitee_accepted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "partner_collaborations_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "partner_collaborations_requester_profile_id_fkey" FOREIGN KEY ("requester_profile_id") REFERENCES "business_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "partner_collaborations_invitee_profile_id_fkey" FOREIGN KEY ("invitee_profile_id") REFERENCES "business_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "partner_package_inclusions" (
    "id" TEXT NOT NULL,
    "collaboration_id" TEXT NOT NULL,
    "vendor_profile_id" TEXT NOT NULL,
    "partner_profile_id" TEXT NOT NULL,
    "vendor_package_id" TEXT NOT NULL,
    "partner_package_id" TEXT NOT NULL,
    "vendor_package_name" TEXT NOT NULL,
    "partner_package_name" TEXT NOT NULL,
    "vendor_package_price" INTEGER NOT NULL,
    "vendor_deposit_percentage" INTEGER NOT NULL,
    "partner_package_price" INTEGER NOT NULL,
    "partner_deposit_percentage" INTEGER NOT NULL,
    "status" "PartnerPackageInclusionStatus" NOT NULL DEFAULT 'PENDING',
    "agreement_version" TEXT NOT NULL,
    "agreement_text" TEXT NOT NULL,
    "partner_accepted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "partner_package_inclusions_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "partner_package_inclusions_collaboration_id_fkey" FOREIGN KEY ("collaboration_id") REFERENCES "partner_collaborations"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "partner_package_inclusions_vendor_profile_id_fkey" FOREIGN KEY ("vendor_profile_id") REFERENCES "business_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "partner_package_inclusions_partner_profile_id_fkey" FOREIGN KEY ("partner_profile_id") REFERENCES "business_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "partner_package_inclusions_vendor_package_id_fkey" FOREIGN KEY ("vendor_package_id") REFERENCES "vendor_packages"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "partner_package_inclusions_partner_package_id_fkey" FOREIGN KEY ("partner_package_id") REFERENCES "vendor_packages"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "package_order_partner_lines" (
    "id" TEXT NOT NULL,
    "order_id" TEXT NOT NULL,
    "inclusion_id" TEXT,
    "package_name" TEXT NOT NULL,
    "partner_business_name" TEXT NOT NULL,
    "package_price" INTEGER NOT NULL,
    "deposit_amount" INTEGER NOT NULL,
    "deposit_percentage" INTEGER NOT NULL,
    CONSTRAINT "package_order_partner_lines_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "package_order_partner_lines_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "package_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "package_order_partner_lines_inclusion_id_fkey" FOREIGN KEY ("inclusion_id") REFERENCES "partner_package_inclusions"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX "partner_collaborations_requester_profile_id_status_created_at_idx" ON "partner_collaborations"("requester_profile_id", "status", "created_at");
CREATE INDEX "partner_collaborations_invitee_profile_id_status_created_at_idx" ON "partner_collaborations"("invitee_profile_id", "status", "created_at");
CREATE INDEX "partner_package_inclusions_collaboration_id_status_idx" ON "partner_package_inclusions"("collaboration_id", "status");
CREATE INDEX "partner_package_inclusions_vendor_profile_id_status_created_at_idx" ON "partner_package_inclusions"("vendor_profile_id", "status", "created_at");
CREATE INDEX "partner_package_inclusions_partner_profile_id_status_created_at_idx" ON "partner_package_inclusions"("partner_profile_id", "status", "created_at");
CREATE INDEX "partner_package_inclusions_vendor_package_id_status_idx" ON "partner_package_inclusions"("vendor_package_id", "status");
CREATE INDEX "package_order_partner_lines_order_id_idx" ON "package_order_partner_lines"("order_id");