CREATE TYPE "PackageOrderStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED');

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

CREATE INDEX "package_orders_client_id_created_at_idx" ON "package_orders"("client_id", "created_at");
CREATE INDEX "package_orders_vendor_profile_id_status_created_at_idx" ON "package_orders"("vendor_profile_id", "status", "created_at");
CREATE INDEX "package_orders_vendor_package_id_idx" ON "package_orders"("vendor_package_id");

ALTER TABLE "package_orders"
    ADD CONSTRAINT "package_orders_client_id_fkey"
    FOREIGN KEY ("client_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "package_orders"
    ADD CONSTRAINT "package_orders_vendor_profile_id_fkey"
    FOREIGN KEY ("vendor_profile_id") REFERENCES "business_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "package_orders"
    ADD CONSTRAINT "package_orders_vendor_package_id_fkey"
    FOREIGN KEY ("vendor_package_id") REFERENCES "vendor_packages"("id") ON DELETE SET NULL ON UPDATE CASCADE;
