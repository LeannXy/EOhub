ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'CLIENT_CORPORATE';

CREATE TYPE "CorporateEventStatus" AS ENUM ('PLANNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');
CREATE TYPE "CorporateInvoiceStatus" AS ENUM ('PAID', 'OUTSTANDING', 'OVERDUE');
CREATE TYPE "CorporateApprovalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

CREATE TABLE "corporate_organizations" (
  "id" TEXT NOT NULL,
  "owner_id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "corporate_organizations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "corporate_events" (
  "id" TEXT NOT NULL,
  "organization_id" TEXT NOT NULL,
  "template_id" TEXT,
  "name" TEXT NOT NULL,
  "event_type" TEXT NOT NULL,
  "venue" TEXT NOT NULL,
  "starts_at" TIMESTAMPTZ(3) NOT NULL,
  "guest_count" INTEGER NOT NULL DEFAULT 0,
  "budget_amount" INTEGER NOT NULL DEFAULT 0,
  "status" "CorporateEventStatus" NOT NULL DEFAULT 'PLANNED',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "corporate_events_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "corporate_event_templates" (
  "id" TEXT NOT NULL,
  "organization_id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "guest_range" TEXT NOT NULL,
  "service_label" TEXT NOT NULL,
  "cover_image" TEXT NOT NULL,
  "budget_amount" INTEGER NOT NULL DEFAULT 0,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "corporate_event_templates_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "corporate_team_members" (
  "id" TEXT NOT NULL,
  "organization_id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "role_title" TEXT NOT NULL,
  "department" TEXT NOT NULL,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "corporate_team_members_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "corporate_invoices" (
  "id" TEXT NOT NULL,
  "organization_id" TEXT NOT NULL,
  "event_id" TEXT,
  "invoice_number" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "amount" INTEGER NOT NULL,
  "due_at" TIMESTAMPTZ(3) NOT NULL,
  "status" "CorporateInvoiceStatus" NOT NULL DEFAULT 'OUTSTANDING',
  "issued_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "corporate_invoices_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "corporate_approvals" (
  "id" TEXT NOT NULL,
  "organization_id" TEXT NOT NULL,
  "event_id" TEXT,
  "title" TEXT NOT NULL,
  "requested_by" TEXT NOT NULL,
  "due_at" TIMESTAMPTZ(3),
  "status" "CorporateApprovalStatus" NOT NULL DEFAULT 'PENDING',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "decided_at" TIMESTAMPTZ(3),
  CONSTRAINT "corporate_approvals_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "corporate_portfolio_items" (
  "id" TEXT NOT NULL,
  "organization_id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "event_type" TEXT NOT NULL,
  "cover_image" TEXT NOT NULL,
  "summary" TEXT NOT NULL DEFAULT '',
  "event_date" TIMESTAMPTZ(3) NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "corporate_portfolio_items_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "corporate_organizations_owner_id_key" ON "corporate_organizations"("owner_id");
CREATE INDEX "corporate_events_organization_id_starts_at_idx" ON "corporate_events"("organization_id", "starts_at");
CREATE INDEX "corporate_events_organization_id_status_idx" ON "corporate_events"("organization_id", "status");
CREATE INDEX "corporate_event_templates_organization_id_is_active_idx" ON "corporate_event_templates"("organization_id", "is_active");
CREATE UNIQUE INDEX "corporate_team_members_organization_id_email_key" ON "corporate_team_members"("organization_id", "email");
CREATE INDEX "corporate_team_members_organization_id_created_at_idx" ON "corporate_team_members"("organization_id", "created_at");
CREATE UNIQUE INDEX "corporate_invoices_organization_id_invoice_number_key" ON "corporate_invoices"("organization_id", "invoice_number");
CREATE INDEX "corporate_invoices_organization_id_issued_at_status_idx" ON "corporate_invoices"("organization_id", "issued_at", "status");
CREATE INDEX "corporate_approvals_organization_id_status_created_at_idx" ON "corporate_approvals"("organization_id", "status", "created_at");
CREATE INDEX "corporate_portfolio_items_organization_id_event_date_idx" ON "corporate_portfolio_items"("organization_id", "event_date");

ALTER TABLE "corporate_organizations" ADD CONSTRAINT "corporate_organizations_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "corporate_events" ADD CONSTRAINT "corporate_events_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "corporate_organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "corporate_events" ADD CONSTRAINT "corporate_events_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "corporate_event_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "corporate_event_templates" ADD CONSTRAINT "corporate_event_templates_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "corporate_organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "corporate_team_members" ADD CONSTRAINT "corporate_team_members_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "corporate_organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "corporate_invoices" ADD CONSTRAINT "corporate_invoices_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "corporate_organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "corporate_invoices" ADD CONSTRAINT "corporate_invoices_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "corporate_events"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "corporate_approvals" ADD CONSTRAINT "corporate_approvals_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "corporate_organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "corporate_approvals" ADD CONSTRAINT "corporate_approvals_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "corporate_events"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "corporate_portfolio_items" ADD CONSTRAINT "corporate_portfolio_items_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "corporate_organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
