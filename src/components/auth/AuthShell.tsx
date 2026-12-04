import Link from 'next/link';
import type { ReactNode } from 'react';

export interface TimelineStepItem {
  title: string;
  description: string;
}

interface AuthShellProps {
  badge: string;
  headingLead: string;
  headingAccent: string;
  subtitle: string;
  infoTitle: string;
  infoSteps: readonly TimelineStepItem[];
  topActionHref: string;
  topActionLabel: string;
  children: ReactNode;
}

export function AuthShell({
  badge,
  headingLead,
  headingAccent,
  subtitle,
  infoTitle,
  infoSteps,
  topActionHref,
  topActionLabel,
  children,
}: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900">
      {/* Top Navbar */}
      <header className="border-b border-slate-200/70 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/login" className="flex items-center gap-2.5">
            <span className="grid h-7 w-7 grid-cols-2 gap-0.5 rounded-md bg-blue-600 p-1.5">
              <span className="rounded-[1px] bg-white" />
              <span className="rounded-[1px] bg-white/80" />
              <span className="rounded-[1px] bg-white/80" />
              <span className="rounded-[1px] bg-white" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">EOHub</span>
          </Link>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-slate-500 sm:inline">Bantuan</span>
            <Link
              href={topActionHref}
              className="rounded-lg border border-blue-600 px-4 py-1.5 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
            >
              {topActionLabel}
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-start gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:py-12">
        {/* Left Column */}
        <section className="space-y-6 lg:col-span-5">
          <span className="inline-block rounded-full bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-600">
            {badge}
          </span>

          <div className="space-y-3">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              {headingLead}{' '}
              <span className="block text-blue-600">{headingAccent}</span>
            </h1>
            <p className="text-sm leading-relaxed text-slate-600">{subtitle}</p>
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white">
                ✓
              </span>
              <h2 className="text-base font-bold text-slate-900">{infoTitle}</h2>
            </div>

            <ol className="space-y-5">
              {infoSteps.map((step, index) => {
                const isFirst = index === 0;
                return (
                  <li key={step.title} className="relative flex gap-3.5">
                    {index < infoSteps.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="absolute left-3 top-7 h-[calc(100%-0.5rem)] w-px bg-slate-200"
                      />
                    )}
                    <span
                      className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                        isFirst
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {index + 1}
                    </span>
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-slate-900">{step.title}</p>
                      <p className="text-xs leading-relaxed text-slate-500">{step.description}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* Right Column Card */}
        <section className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
          {children}
        </section>
      </main>

      {/* Dark Navy Footer */}
      <footer className="bg-[#0B162C] text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs sm:flex-row sm:px-6">
          <span className="text-sm font-bold text-white">EOHub</span>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Contact Support</span>
          </div>
          <span>© {new Date().getFullYear()} EOHub. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
