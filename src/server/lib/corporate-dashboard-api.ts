import { NextResponse } from 'next/server';
import { getCurrentUserWithProfile } from '@/server/services/auth.service';
import { prisma } from '@/server/lib/prisma';

const jakartaYear = () => Number(new Intl.DateTimeFormat('en', { timeZone: 'Asia/Jakarta', year: 'numeric' }).format(new Date()));
const jakartaToday = () => new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Jakarta',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date());

async function getCorporateAccess() {
  const user = await getCurrentUserWithProfile();
  if (!user) {
    return { response: NextResponse.json({ ok: false, error: 'Silakan masuk terlebih dahulu.' }, { status: 401 }) };
  }
  if (user.role !== 'CLIENT_CORPORATE' && user.role !== 'PARTNER') {
    return { response: NextResponse.json({ ok: false, error: 'Akses khusus client korporat.' }, { status: 403 }) };
  }
  let organization = await prisma.corporateOrganization.findUnique({
    where: { ownerId: user.id },
    select: { id: true, name: true },
  });
  if (!organization && user.role === 'PARTNER') {
    organization = await prisma.corporateOrganization.upsert({
      where: { ownerId: user.id },
      update: {},
      create: {
        ownerId: user.id,
        name: user.businessProfile?.businessName ?? user.username,
      },
      select: { id: true, name: true },
    });
  }
  if (!organization) {
    return { response: NextResponse.json({ ok: false, error: 'Workspace perusahaan belum tersedia.' }, { status: 404 }) };
  }
  return { user, organization };
}

export async function getCorporateDashboardResponse() {
  try {
    const access = await getCorporateAccess();
    if ('response' in access) return access.response;
    const { organization } = access;
    const year = jakartaYear();
    const today = jakartaToday();
    const [events, templates, team, invoices, approvals, portfolio] = await Promise.all([
      prisma.corporateEvent.findMany({
        where: { organizationId: organization.id },
        include: { template: { select: { name: true } } },
        orderBy: [{ startsAt: 'asc' }, { id: 'asc' }],
      }),
      prisma.corporateEventTemplate.findMany({
        where: { organizationId: organization.id, isActive: true },
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      }),
      prisma.corporateTeamMember.findMany({
        where: { organizationId: organization.id },
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      }),
      prisma.corporateInvoice.findMany({
        where: { organizationId: organization.id },
        include: { event: { select: { name: true } } },
        orderBy: [{ dueAt: 'asc' }, { id: 'asc' }],
      }),
      prisma.corporateApproval.findMany({
        where: { organizationId: organization.id },
        include: { event: { select: { name: true } } },
        orderBy: [{ status: 'asc' }, { dueAt: 'asc' }, { id: 'asc' }],
      }),
      prisma.corporatePortfolioItem.findMany({
        where: { organizationId: organization.id },
        orderBy: [{ eventDate: 'desc' }, { id: 'asc' }],
      }),
    ]);
    const yearEvents = events.filter((event) => Number(new Intl.DateTimeFormat('en', {
      timeZone: 'Asia/Jakarta', year: 'numeric',
    }).format(event.startsAt)) === year);
    const upcomingEvents = events.filter((event) =>
      event.status !== 'CANCELLED' && event.startsAt.toISOString().slice(0, 10) >= today,
    );
    const annualInvoices = invoices.filter((invoice) => Number(new Intl.DateTimeFormat('en', {
      timeZone: 'Asia/Jakarta', year: 'numeric',
    }).format(invoice.issuedAt)) === year);

    return NextResponse.json({
      ok: true,
      organization,
      events,
      templates,
      team,
      invoices,
      approvals,
      portfolio,
      today,
      stats: {
        activeEvents: events.filter((event) => event.status === 'PLANNED' || event.status === 'IN_PROGRESS').length,
        upcomingEvents: upcomingEvents.length,
        eventsThisYear: yearEvents.length,
        annualSpending: annualInvoices.reduce((sum, invoice) => sum + invoice.amount, 0),
        outstandingInvoices: invoices
          .filter((invoice) => invoice.status !== 'PAID')
          .reduce((sum, invoice) => sum + invoice.amount, 0),
        pendingApprovals: approvals.filter((approval) => approval.status === 'PENDING').length,
      },
      currentMonth: `${year}-${new Intl.DateTimeFormat('en', { timeZone: 'Asia/Jakarta', month: '2-digit' }).format(new Date())}`,
    });
  } catch (error) {
    console.error('Corporate dashboard load failed:', error);
    return NextResponse.json({ ok: false, error: 'Dashboard korporat belum dapat dimuat.' }, { status: 500 });
  }
}

export async function createCorporateEventResponse(request: Request) {
  try {
    const access = await getCorporateAccess();
    if ('response' in access) return access.response;
    const body = await request.json().catch(() => null) as Record<string, unknown> | null;
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const eventType = typeof body?.eventType === 'string' ? body.eventType.trim() : '';
    const venue = typeof body?.venue === 'string' ? body.venue.trim() : '';
    const date = typeof body?.date === 'string' ? body.date.trim() : '';
    const guestCount = typeof body?.guestCount === 'number' ? body.guestCount : 0;
    const budgetAmount = typeof body?.budgetAmount === 'number' ? body.budgetAmount : 0;
    const templateId = typeof body?.templateId === 'string' ? body.templateId : null;
    const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T09:00:00+07:00`) : null;

    if (name.length < 2 || name.length > 120 || eventType.length < 2 || eventType.length > 80 || venue.length < 2 || venue.length > 180) {
      return NextResponse.json({ ok: false, error: 'Nama acara, jenis acara, dan venue wajib diisi.' }, { status: 400 });
    }
    if (!parsedDate || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
      return NextResponse.json({ ok: false, error: 'Tanggal acara tidak valid.' }, { status: 400 });
    }
    if (!Number.isSafeInteger(guestCount) || guestCount < 1 || guestCount > 100_000 || !Number.isSafeInteger(budgetAmount) || budgetAmount < 0 || budgetAmount > 2_147_483_647) {
      return NextResponse.json({ ok: false, error: 'Jumlah tamu atau anggaran tidak valid.' }, { status: 400 });
    }
    if (templateId) {
      const template = await prisma.corporateEventTemplate.findFirst({
        where: { id: templateId, organizationId: access.organization.id, isActive: true },
        select: { id: true },
      });
      if (!template) return NextResponse.json({ ok: false, error: 'Template acara tidak ditemukan.' }, { status: 404 });
    }

    const event = await prisma.corporateEvent.create({
      data: {
        organizationId: access.organization.id,
        templateId,
        name,
        eventType,
        venue,
        startsAt: parsedDate,
        guestCount,
        budgetAmount,
      },
    });
    return NextResponse.json({ ok: true, event }, { status: 201 });
  } catch (error) {
    console.error('Corporate event create failed:', error);
    return NextResponse.json({ ok: false, error: 'Acara baru gagal disimpan.' }, { status: 500 });
  }
}

export async function createCorporateTeamMemberResponse(request: Request) {
  try {
    const access = await getCorporateAccess();
    if ('response' in access) return access.response;
    const body = await request.json().catch(() => null) as Record<string, unknown> | null;
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const roleTitle = typeof body?.roleTitle === 'string' ? body.roleTitle.trim() : '';
    const department = typeof body?.department === 'string' ? body.department.trim() : '';
    if (name.length < 2 || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || roleTitle.length < 2 || roleTitle.length > 80 || department.length < 2 || department.length > 100) {
      return NextResponse.json({ ok: false, error: 'Nama, email, role, dan departemen wajib diisi dengan benar.' }, { status: 400 });
    }
    const member = await prisma.corporateTeamMember.create({
      data: { organizationId: access.organization.id, name, email, roleTitle, department, isActive: false },
    });
    return NextResponse.json({ ok: true, member }, { status: 201 });
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
      return NextResponse.json({ ok: false, error: 'Email ini sudah ada di dalam tim.' }, { status: 409 });
    }
    console.error('Corporate team invite failed:', error);
    return NextResponse.json({ ok: false, error: 'Undangan anggota tim gagal dibuat.' }, { status: 500 });
  }
}

export async function updateCorporateApprovalResponse(request: Request, approvalId: string) {
  try {
    const access = await getCorporateAccess();
    if ('response' in access) return access.response;
    const body = await request.json().catch(() => null) as Record<string, unknown> | null;
    const status = body?.status;
    if (status !== 'APPROVED' && status !== 'REJECTED') {
      return NextResponse.json({ ok: false, error: 'Keputusan approval tidak valid.' }, { status: 400 });
    }
    const result = await prisma.corporateApproval.updateMany({
      where: { id: approvalId, organizationId: access.organization.id, status: 'PENDING' },
      data: { status, decidedAt: new Date() },
    });
    if (!result.count) return NextResponse.json({ ok: false, error: 'Approval tidak ditemukan atau sudah diproses.' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Corporate approval update failed:', error);
    return NextResponse.json({ ok: false, error: 'Approval gagal diperbarui.' }, { status: 500 });
  }
}
