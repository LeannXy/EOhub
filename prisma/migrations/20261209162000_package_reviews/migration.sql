CREATE TABLE "package_reviews" (
    "id" TEXT NOT NULL,
    "order_id" TEXT NOT NULL,
    "vendor_package_id" TEXT,
    "rating" INTEGER NOT NULL,
    "body" TEXT NOT NULL,
    "vendor_reply" TEXT,
    "vendor_replied_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "package_reviews_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "package_reviews_order_id_key" ON "package_reviews"("order_id");
CREATE INDEX "package_reviews_vendor_package_id_created_at_idx" ON "package_reviews"("vendor_package_id", "created_at");

ALTER TABLE "package_reviews"
ADD CONSTRAINT "package_reviews_order_id_fkey"
FOREIGN KEY ("order_id") REFERENCES "package_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "package_reviews"
ADD CONSTRAINT "package_reviews_vendor_package_id_fkey"
FOREIGN KEY ("vendor_package_id") REFERENCES "vendor_packages"("id") ON DELETE SET NULL ON UPDATE CASCADE;
