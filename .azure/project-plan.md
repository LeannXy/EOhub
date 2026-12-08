# EOHub Implementation Plan

**Status**: Planning
**Created**: 2026-12-08
**Mode**: Planning
**App Type**: SPA + API
**Primary Stack**: Next.js 16.5.0, React 19.3.1, TypeScript, Tailwind CSS 4, Prisma 7.10.1, PostgreSQL

**Implementation target**: Implement EOHub as a React application inside the existing Next.js 16 App Router project. Use TSX components, App Router pages/layouts/loading/error boundaries, Server Components, and Client Components only where browser interactivity is required.

## 1. Project Summary

EOHub is an Indonesian event-planning marketplace and operations platform for:
- Personal users planning events and making bookings.
- Corporate customers purchasing events or managed services.
- Vendors offering packages, availability, fulfillment, and financial records.
- Vendor partners receiving assignments and managing execution.
- Administrators managing customers, vendors, events, transactions, verifications, fees, templates, and audit logs.

The implementation will preserve the existing App Router application, complete the route skeletons, and connect the current static/demo surfaces to typed data and role-aware workflows. It will not introduce Azure Functions as a replacement for the existing Next.js application backend.

**Scope boundaries**
- This turn produces and validates the implementation plan only.
- No source code or scaffold output is changed.
- Third-party payment and document-storage integrations may be abstracted behind adapters until credentials are available.

## 2. Requirements

- Build on the existing Next.js 16.5.0 / React 19.3.1 / TypeScript repository.
- Use Indonesian copy in public and dashboard surfaces; retain the existing EOHub brand language.
- Use the supplied draw.io workflow for customer, vendor, partner, and admin lifecycle decisions.
- Convert the Stitch prototype assets into reusable Next.js components rather than duplicating standalone Tailwind HTML.
- Keep public discovery routes usable without sign-in; protect personal, vendor, partner, and admin operations.
- Require role-based authorization for `USER`, `ORGANIZER`, `ADMIN`, and introduce `VENDOR` and `VENDOR_PARTNER` consistently with existing route comments.
- Support responsive desktop/mobile layouts, keyboard navigation, and visible loading/error/empty states.
- Store relational data in PostgreSQL through Prisma 7 and generated client code.
- Add object storage for package and invitation media, verification documents, receipts, contracts, and guest exports.
- Use testable server boundaries for payment webhooks and availability changes.

## 3. Architecture

**Frontend service**
- Next.js 16.5.0 App Router under `src/app`, using React 19.3.1 TSX components.
- Use typed App Router layouts and route modules; follow the repository's existing `LayoutProps<"/">` convention and Next 16 typed-route behavior.
- Default to React Server Components for route shells, data reads, metadata, and static UI. Add `"use client"` only to interactive React components such as menus, forms, calendars, editors, filters, dialogs, and stateful dashboards.
- Use `next/link` for internal navigation and `next/image` for local or configured remote images.
- Keep route pages thin and compose reusable React components from `src/components` with route-specific server/container components where needed.
- Preserve Next.js route groups: `(public)`, `(auth)`, `(user)`, `(vendor)`, `(vendor-partner)`, and `(admin)`. Shared React UI must remain in `src/components`, not inside one route.
- Use Next.js `loading.tsx`, `error.tsx`, `not-found.tsx`, Suspense boundaries, and route-level metadata as implementation surfaces are completed.
- Use React form patterns for interactive flows, with Server Actions or Route Handlers for mutations rather than moving data access into browser components.
- Retain Tailwind CSS 4 utility styling and the existing Plus Jakarta Sans token setup from `src/app/globals.css`; do not introduce a conflicting style framework.
- Route groups separate public, auth, personal user, vendor, partner, and admin surfaces.
- Reusable UI remains in `src/components`; route pages should compose section components and remain thin.
- Use Server Components by default. Add `"use client"` only for local interaction, forms, menus, calendars, and stateful editors.
- Preserve typed route layouts such as `LayoutProps<"/">` and Next 16 route conventions.
- Use `next/image` for local/proxyable imagery and explicit dimensions or a `fill` container.
- Keep `plusJakartaSans` from `src/components/site/fonts.ts` and `src/app/globals.css` as the shared typography and palette source.

**Backend service**
- Implement application APIs with Next.js 16 Route Handlers and React Server Component Server Actions.
- Add a thin server layer under `src/server/repositories`, `src/server/services`, `src/server/lib`, and `src/server/actions`.
- Route handlers should adapt HTTP/payment/webhook concerns; services should own domain workflows; repositories should own Prisma queries.
- Replace the placeholder `src/middleware.ts` authorization scaffold with Next.js 16-compatible session/RBAC enforcement. The repository should verify the installed Next convention (in particular whether `proxy.ts` is emitted or required) before implementation.
- Protect route families and enforce object authorization within services, not only in navigation.

**Integration boundaries**
- Authentication: NextAuth/Auth.js OTP-compatible session, or a repository-approved equivalent already introduced by implementation; no provider decision is embedded in this plan.
- Payments: provider adapter with signed webhook verification and idempotency.
- Storage: presigned upload/download adapter with server-side validation and metadata records.
- Exports: server-side CSV/XLSX/PDF generation, with Blob Storage retained for generated files.
- Notifications: persist or queue notification records for vendor/customer state transitions.

## 4. Data Model

The existing Prisma schema is the starting point:
- `User`: identity, optional password/OTP state, role, events, bookings, and timestamps.
- `Event`: title, description, location, date, price, capacity, organizer, bookings, and timestamps.
- `Booking`: user, event, status, and creation timestamp.
- `Role`: `USER`, `ORGANIZER`, `ADMIN`.

Implementation must extend the model for existing EOHub workflows, including:
- A role model that also represents `VENDOR`, `VENDOR_PARTNER`, and `SUPER_ADMIN`, or an explicit migration strategy that preserves existing role values.
- Vendor and partner organizations, verification state, memberships, and assigned staff.
- Vendor package/catalog records, package components, portfolio/media references, and availability/blackout slots.
- Event/customer/corporate metadata, guest records, invitations, templates, and exports.
- Booking lifecycle states for pending, awaiting vendor, confirmed, cancelled, rejected/refunded, in-progress, completed, and reviewed.
- Payment records for DP, pending, paid, refund, payout, and settlement states, with provider identifiers and idempotency keys.
- Transaction, fee, commission, contract, and audit-log records.
- Notifications and message/thread records needed by customer, vendor, and partner dashboards.

Prisma 7 notes:
- Preserve `prisma/schema.prisma`, `prisma7.config.ts`, and `DATABASE_URL`.
- Preserve the generated client location `src/generated/prisma`.
- Add migrations for all schema changes; do not edit generated client files.
- Validate schema changes with `npx prisma validate`, `npx prisma generate`, and migration apply/rollback procedures.
- Add relational indexes for common lookups: role, organizer, event date, booking status, vendor/user ownership, and payment provider identifiers.
- Use enum-backed status fields instead of unconstrained strings where state is known.
- Add database uniqueness and capacity/booking constraints or transactions around availability and payment transitions.

## 5. UI/UX

**Next.js and React implementation pattern**
- Render public and dashboard React trees through the Next.js 16 App Router, using TSX components and route segments.
- Build reusable React components for navigation, cards, badges, tables, filters, dialogs, forms, empty states, loading skeletons, and status timelines.
- Use `"use client"` only for browser interaction: controlled form fields, calendars, menus, search/filter state, invitation-editor state, and checkout behavior.
- Keep Prisma, secrets, and privileged authorization outside Client Components. Pass serialized view data and typed Server Actions through server/container boundaries.
- Use Next.js metadata and route segments for titles and public SEO; use `generateMetadata` where detail data is available.
- Use `next/link`, `next/image`, accessible native controls, semantic HTML, and responsive Tailwind CSS 4 classes consistent with the existing repository.
- Add route-level `loading.tsx`, `error.tsx`, `not-found.tsx`, and Suspense boundaries as server-backed surfaces are implemented.
- Retain no silent `.gitkeep` placeholders in routes that are ready for implementation.

**Public surfaces**
- Finish landing, how-it-works, inspirations, packages, package detail/customization/booking, vendor directory/detail, join-vendor, planner, checkout, invitation, invoice, and completed-event review flows.
- Replace mock catalog arrays gradually with repository-backed data while retaining typed fallback/loading behavior.
- Keep public routes in the `(public)` route group and reuse `SiteLayout`, header, footer, and shared UI primitives.

**Authentication**
- Complete login, registration variants, role onboarding, and OTP verification.
- Redirect authenticated users to role-appropriate dashboards.
- Clearly communicate invalid, expired, and unverified states.

**Personal dashboard**
- Complete overview, events, bookings, invitations, guests, and completed-event review.
- Add real event detail, guest management, timeline/status, payment summary, and invitation links.

**Vendor console**
- Complete orders, catalog/services, calendar, customers/messages, finance, reviews, profile, and verification.
- Use vendor-side state machines for confirmation, rejection/refund, execution, payout, and completion.
- Surface schedule conflicts before confirming orders.

**Partner console**
- Complete requests/orders, package proposals, event execution, finance, communication, and organization views.
- Make assignments explicit and keep partner access restricted to assigned work.

**Admin console**
- Implement personal and corporate customer management, corporate detail, event/transaction oversight, vendor verification, fee settings, templates, exports, audit logs, payouts, and super-admin settings.
- Convert the supplied corporate admin and personal admin HTML prototypes into React/Tailwind components.
- Preserve high-density table patterns, filters, detail drawers/pages, status badges, and export actions.

**Responsive and accessibility**
- Maintain a 1280px desktop container and 16px mobile page margin.
- Use the existing fixed sidebar/mobile navigation patterns.
- Use semantic landmarks, labeled controls, focus states, visible skip navigation where practical, and non-color-only status indicators.
- Provide `prefers-reduced-motion` behavior and print styles already represented by `globals.css`.

## 6. Design System & UI

**Component Library**: Existing Tailwind CSS primitives plus Lucide icons; adopt no new component framework unless an implementation gap requires it.

- **Visual direction**: sophisticated corporate, premium, calm, with navy and electric-blue brand anchors.
- **Palette**: Midnight Navy `#000a24`, Electric Blue `#0051d5`, Gold `#f8bd45`, Canvas `#f7f9fb`, cool neutrals, and defined error/red states.
- **Typography**: Plus Jakarta Sans only; preserve display, headline, body, label, and caption hierarchy.
- **Layout**: 12-column desktop grid, 24px gutters, 1280px maximum, 16px mobile margin, and 8px base spacing.
- **Shapes**: large cards use 24–32px radius; buttons and inputs use 12–16px radius; badges/icons use 8px or full radius.
- **Depth**: soft ambient shadows, light borders, tonal stacking, and 12px backdrop blur for glass utility surfaces.
- **States**: primary, secondary, outline, hover, active, focus, disabled, loading, empty, and error treatments.
- **Icons**: continue Lucide React in product surfaces and Material Symbols only where retaining a supplied prototype reference is necessary.

The implementation should follow the supplied design asset rather than reproducing standalone Stitch HTML. Shared primitives include BrandHeader, Footer, Card, Badge, StatusChip, Table, FilterBar, DetailPanel, FormField, EmptyState, Skeleton, and ConfirmationDialog.

## 7. Implementation Sequence

1. **Foundation and data boundary**
   - Validate Next 16 conventions and replace placeholder middleware with the repository's current proxy/RBAC pattern.
   - Configure Prisma 7 environment handling, validate/generate clients, and establish migrations.
   - Add shared role/status types, server auth helpers, Prisma repository helpers, and error/result conventions.

2. **Identity and role routing**
   - Complete login/register/OTP/onboarding flows.
   - Protect personal, vendor, partner, and admin routes.
   - Add redirect and unauthorized handling.

3. **Catalog and discovery**
   - Replace mock package/vendor/inspiration data with relational repositories.
   - Complete package detail, customization, vendor detail, filtering, and availability views.
   - Add local/object media references.

4. **Booking and payment lifecycle**
   - Create event/booking records and capacity/availability transactions.
   - Implement payment checkout adapter, deposit/final payment states, provider webhooks, cancellation/refund, and payout records.
   - Add customer and vendor confirmation transitions with audit records.

5. **Vendor and partner operations**
   - Complete services/catalog, calendars, orders, assignments, execution, finance, communication, verification, and organization screens.
   - Enforce ownership and assignment checks at the service/repository boundary.

6. **Customer event operations**
   - Complete event overview, guest management, invitations, exports, booking status, invoice, and review.
   - Add invitation generation and guest export adapters.

7. **Admin operations**
   - Convert the supplied admin prototypes into personal/corporate customer tables and corporate detail.
   - Add dashboard, vendors, events, transactions, verifications, fee settings, templates, analytics, support, payouts, and audit log views.

8. **Polishing**
   - Normalize loading, empty, error, success, and confirmation states.
   - Add metadata, Open Graph assets, sitemap/robots if public deployment requires them, and responsive accessibility checks.
   - Remove remaining `.gitkeep` placeholders only where routes/components are implemented.

## 8. Verification

- Verify React Client/Server Component boundaries and use the installed Next 16 build tooling for all App Router routes.
- Run Next.js route/type generation and confirm no dynamic or static rendering conflicts in Server Components.
- Test navigation with `next/link`, image rendering with `next/image`, metadata, loading boundaries, error boundaries, not-found routes, and redirect behavior.
- Verify responsive React UI with browser automation at public, authentication, user, vendor, partner, and admin breakpoints.
- Run `npm run lint`.
- Run `npm run build`.
- Run a clean Prisma validation/generation cycle.
- Verify every route returns a valid response or intentional not-found/redirect.
- Exercise role matrix: unauthenticated, USER, ORGANIZER, VENDOR, VENDOR_PARTNER, ADMIN, and SUPER_ADMIN.
- Test booking transitions, concurrent availability, payment idempotency, cancellation/refund, and payout state changes.
- Test OTP/session expiry, protected-route redirects, and object authorization.
- Test file upload type/size limits and signed URL expiry.
- Test all admin personal/corporate tables and detail routes at desktop and mobile widths.
- Test keyboard-only navigation and focus visibility across menus, dialogs, and forms.
- Run Lighthouse or equivalent checks for public pages; target no severe accessibility regressions.
- Smoke-test the landing, discovery, package/customization/booking, vendor, partner, and admin flows.

## 9. Deployment and Configuration

- Required environment variables:
  - `DATABASE_URL`
  - Authentication/session secret and provider credentials
  - Object-storage connection, bucket/container, and public/private URL settings
  - Payment provider public/secret keys and signed webhook secret
  - Application base URL
- Do not commit credentials or local storage artifacts.
- Use separate development, preview, and production databases and storage containers.
- Run Prisma migrations before application rollout.
- Configure payment webhooks and upload CORS/presigned URL behavior for the deployed origin.
- Plan no Azure deployment-specific resources in this turn; deployment credentials and target SKU are deferred to the deployment phase.

## 10. Risks and Mitigations

- **Role mismatch**: existing Prisma `Role` is narrower than route comments and prototype workflows. Mitigate with an explicit schema migration and centralized role guards.
- **Status drift**: string booking states and provider states can diverge. Mitigate with enums, transition helpers, provider IDs, and audit records.
- **Availability races**: simultaneous bookings can oversell capacity. Mitigate with database transactions and conflict checks.
- **Prototype drift**: external Stitch HTML can become a visual copy rather than a maintainable component. Mitigate by extracting shared design tokens and React primitives first.
- **Authentication gap**: placeholder API/auth routes are not functional. Mitigate by implementing session and RBAC before exposing dashboard mutations.
- **Payment safety**: webhook replay or delayed callbacks can duplicate state. Mitigate with signed verification, idempotency keys, and provider event records.
- **Storage security**: public uploads or guessed URLs can expose documents. Mitigate with private containers, presigned URLs, ownership checks, and server-side MIME/size validation.
- **Next 16 convention drift**: the repository may require proxy or generated route typing updates. Mitigate by checking installed Next 16 documentation and validating the build at each foundation step.
