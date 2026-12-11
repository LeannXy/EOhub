"use client";

import {
  BarChart3,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Minus,
  Search,
  ShieldCheck,
  Store,
  UserPlus,
  UserRound,
  UsersRound,
  WalletCards,
  X,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

type UserRole = "ADMIN" | "USER" | "CLIENT_CORPORATE" | "PARTNER" | "VENDOR";

type AdminUser = {
  id: string;
  username: string;
  email: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  businessProfile: {
    businessName: string;
    businessCategory: string;
    city: string | null;
    verificationStatus: "PENDING" | "VERIFIED" | "REJECTED";
  } | null;
};

type UsersResponse = {
  items?: AdminUser[];
  total?: number;
  roleCounts?: { role: UserRole; count: number }[];
  error?: string;
};

const PAGE_SIZE = 10;

const roles: {
  value: UserRole;
  label: string;
  icon: typeof ShieldCheck;
}[] = [
  { value: "ADMIN", label: "Administrator", icon: ShieldCheck },
  { value: "USER", label: "Customer", icon: UserRound },
  { value: "CLIENT_CORPORATE", label: "Corporate Client", icon: Building2 },
  { value: "PARTNER", label: "Partner", icon: UsersRound },
  { value: "VENDOR", label: "Vendor", icon: Store },
];

const modules = [
  { name: "Overview", icon: BarChart3 },
  { name: "User Management", icon: UsersRound },
  { name: "Events", icon: CalendarDays },
  { name: "Customers", icon: UserRound },
  { name: "Finance", icon: WalletCards },
  { name: "Operations", icon: ClipboardCheck },
  { name: "Analytics", icon: BarChart3 },
  { name: "Audit & Settings", icon: FileText },
];

function roleLabel(role: UserRole) {
  return roles.find((item) => item.value === role)?.label ?? role;
}

function formatCreatedAt(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
  }).format(new Date(value));
}

function userInitials(username: string) {
  return username
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function AdminUserRoles() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [roleCounts, setRoleCounts] = useState<{ role: UserRole; count: number }[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [matrixRole, setMatrixRole] = useState<UserRole>("ADMIN");
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadUsers() {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({
          page: String(page),
          pageSize: String(PAGE_SIZE),
        });
        if (query) params.set("query", query);
        if (selectedRole) params.set("role", selectedRole);

        const response = await fetch(`/api/admin/users?${params}`, {
          signal: controller.signal,
        });
        const result = (await response.json()) as UsersResponse;
        if (!response.ok) {
          throw new Error(result.error ?? "Gagal memuat pengguna.");
        }
        setUsers(result.items ?? []);
        setTotal(result.total ?? 0);
        setRoleCounts(result.roleCounts ?? []);
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") return;
        setError(loadError instanceof Error ? loadError.message : "Gagal memuat pengguna.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadUsers();
    return () => controller.abort();
  }, [page, query, selectedRole]);

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const firstUser = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastUser = Math.min(page * PAGE_SIZE, total);
  const matrixRoleHasAdminAccess = matrixRole === "ADMIN";

  function applySearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setQuery(queryInput.trim());
  }

  function selectRole(role: UserRole) {
    const nextRole = selectedRole === role ? null : role;
    setSelectedRole(nextRole);
    setMatrixRole(nextRole ?? "ADMIN");
    setPage(1);
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#191c1e]">
            User Management &amp; Permissions
          </h1>
          <p className="mt-1 text-xs text-muted">Manage accounts and review role-based access.</p>
        </div>
        <button
          type="button"
          disabled
          title="Undangan pengguna belum tersedia"
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-[#111] px-4 text-xs font-semibold text-white opacity-60 sm:self-auto"
        >
          <UserPlus size={15} aria-hidden="true" />
          Invite User
        </button>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(245px,0.72fr)_minmax(0,1.5fr)]">
        <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.035)]">
          <h2 className="mb-4 text-base font-bold text-[#191c1e]">Platform Roles</h2>
          <div className="space-y-1.5">
            {roles.map(({ value, label, icon: Icon }) => {
              const count = roleCounts.find((item) => item.role === value)?.count ?? 0;
              const selected = selectedRole === value;
              return (
                <button
                  type="button"
                  key={value}
                  onClick={() => selectRole(value)}
                  aria-pressed={selected}
                  className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                    selected
                      ? "border-[#b9d0ff] bg-[#f1f5ff]"
                      : "border-transparent hover:bg-[#f7f9fb]"
                  }`}
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#eceef0] text-[#555b65]">
                    <Icon size={15} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-xs font-semibold text-[#252830]">
                    {label}
                  </span>
                  <span className="shrink-0 text-[10px] text-muted">
                    {count} {count === 1 ? "User" : "Users"}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-[10px] leading-4 text-muted">
            Role berasal dari konfigurasi akun aplikasi. Penambahan role khusus belum tersedia.
          </p>
          <button
            type="button"
            disabled
            title="Manajemen definisi role belum tersedia"
            className="mt-4 h-9 w-full rounded-lg border border-line text-[11px] font-semibold text-[#45464d] opacity-60"
          >
            Manage All Roles
          </button>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.035)]">
          <div className="mb-1 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-[#191c1e]">Permission Matrix</h2>
              <p className="mt-1 text-[10px] text-muted">
                Viewing access for:{" "}
                <span className="font-semibold text-electric">{roleLabel(matrixRole)}</span>
              </p>
            </div>
            <button
              type="button"
              disabled
              title="Izin akses ditentukan oleh role aplikasi dan belum dapat diedit per modul"
              className="self-start text-[11px] font-semibold text-electric opacity-60"
            >
              Edit Matrix
            </button>
          </div>

          <p className="mb-3 text-[10px] leading-4 text-muted">
            Akses admin ditentukan oleh role ADMIN. Izin per aksi atau per modul belum dikonfigurasi.
          </p>

          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[400px] border-collapse text-left">
              <thead className="bg-[#f5f6f8]">
                <tr className="text-[10px] font-medium text-[#656b76]">
                  <th scope="col" className="px-3 py-2.5 font-medium">Module</th>
                  <th scope="col" className="px-3 py-2.5 text-center font-medium">Admin Console Access</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eceef1]">
                {modules.map(({ name, icon: Icon }) => (
                  <tr key={name} className="text-xs text-[#30333a]">
                    <th scope="row" className="px-3 py-2.5 font-medium">
                      <span className="inline-flex items-center gap-2">
                        <Icon size={14} className="text-muted" aria-hidden="true" />
                        {name}
                      </span>
                    </th>
                    <td className="px-3 py-2.5 text-center">
                      {matrixRoleHasAdminAccess ? (
                        <CheckCircle2 size={16} className="mx-auto text-electric" aria-label="Has access" />
                      ) : (
                        <Minus size={16} className="mx-auto text-[#b8bdc6]" aria-label="No access" />
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right text-[10px] text-muted">
                      {matrixRoleHasAdminAccess ? "Granted" : "Not granted"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.035)]">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-bold text-[#191c1e]">System Users</h2>
          <div className="flex flex-col gap-2 sm:flex-row">
            <form onSubmit={applySearch} className="relative sm:w-[210px]">
              <Search
                size={14}
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#75777e]"
              />
              <input
                type="search"
                value={queryInput}
                onChange={(event) => setQueryInput(event.target.value)}
                placeholder="Search users..."
                aria-label="Search users"
                className="h-9 w-full rounded-lg border border-transparent bg-[#f3f4f6] pl-9 pr-3 text-[11px] text-[#45464d] outline-none placeholder:text-[#858a93] focus:border-electric"
              />
            </form>
            {selectedRole && (
              <button
                type="button"
                onClick={() => selectRole(selectedRole)}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line px-3 text-[11px] font-semibold text-[#45464d] hover:bg-canvas"
              >
                <X size={13} aria-hidden="true" />
                Clear role
              </button>
            )}
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-3 rounded-lg border border-[#efb7b0] bg-[#fff8f7] px-3 py-2 text-xs text-[#9d3127]">
            {error}
          </div>
        )}

        <p className="mb-2 text-[10px] text-muted">
          Last login is not tracked yet; the table shows account creation date instead.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line text-[10px] font-medium text-[#656b76]">
                <th scope="col" className="px-2 py-3 font-medium">User</th>
                <th scope="col" className="px-2 py-3 font-medium">Role</th>
                <th scope="col" className="px-2 py-3 font-medium">Status</th>
                <th scope="col" className="px-2 py-3 font-medium">Created</th>
                <th scope="col" className="px-2 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eceef1]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-3 py-12 text-center text-xs text-muted">Loading users…</td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-12 text-center text-xs text-muted">
                    {error ? "Users could not be loaded." : "No users found."}
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="text-[11px] text-[#45464d]">
                    <td className="px-2 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#e8edff] text-[10px] font-bold text-navy">
                          {userInitials(user.username)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-semibold text-[#20232a]">{user.username}</span>
                          <span className="block truncate text-[10px] text-muted">{user.email}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-2 py-3">
                      <span className="inline-flex rounded-full bg-[#f1f3f5] px-2.5 py-1 text-[10px] font-medium text-[#45464d]">
                        {roleLabel(user.role)}
                      </span>
                    </td>
                    <td className="px-2 py-3">
                      <span className="inline-flex items-center gap-1.5">
                        <span className={`size-1.5 rounded-full ${user.isActive ? "bg-[#1672e8]" : "bg-[#c6cad1]"}`} />
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-2 py-3 text-[10px] text-[#656b76]">
                      {formatCreatedAt(user.createdAt)}
                    </td>
                    <td className="px-2 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedUser(user)}
                        aria-label={`View ${user.username} details`}
                        className="rounded-md px-2 py-1 text-[10px] font-semibold text-electric hover:bg-[#f1f5ff]"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <footer className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
          <p className="text-[10px] text-muted">
            Showing {firstUser}–{lastUser} of {total.toLocaleString("id-ID")} users
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page <= 1 || loading}
              aria-label="Previous page"
              className="grid size-8 place-items-center rounded-md border border-line text-[#45464d] hover:bg-canvas disabled:opacity-40"
            >
              <ChevronLeft size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
              disabled={page >= pageCount || loading}
              aria-label="Next page"
              className="grid size-8 place-items-center rounded-md border border-line text-[#45464d] hover:bg-canvas disabled:opacity-40"
            >
              <ChevronRight size={15} aria-hidden="true" />
            </button>
          </div>
        </footer>
      </section>

      {selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#000a24]/35 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedUser(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="user-detail-title"
            className="w-full max-w-md rounded-2xl border border-line bg-white p-5 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-electric">User details</p>
                <h2 id="user-detail-title" className="mt-1 text-lg font-bold text-[#191c1e]">
                  {selectedUser.username}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                aria-label="Close user details"
                className="grid size-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-canvas"
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>
            <dl className="mt-5 grid grid-cols-[110px_1fr] gap-x-3 gap-y-3 text-xs">
              <dt className="text-muted">Email</dt>
              <dd className="break-all text-[#30333a]">{selectedUser.email}</dd>
              <dt className="text-muted">Phone</dt>
              <dd className="text-[#30333a]">{selectedUser.phone}</dd>
              <dt className="text-muted">Role</dt>
              <dd className="text-[#30333a]">{roleLabel(selectedUser.role)}</dd>
              <dt className="text-muted">Status</dt>
              <dd className="text-[#30333a]">{selectedUser.isActive ? "Active" : "Inactive"}</dd>
              <dt className="text-muted">Created</dt>
              <dd className="text-[#30333a]">{formatCreatedAt(selectedUser.createdAt)}</dd>
              {selectedUser.businessProfile && (
                <>
                  <dt className="text-muted">Business</dt>
                  <dd className="text-[#30333a]">{selectedUser.businessProfile.businessName}</dd>
                  <dt className="text-muted">Verification</dt>
                  <dd className="text-[#30333a]">{selectedUser.businessProfile.verificationStatus}</dd>
                </>
              )}
            </dl>
          </section>
        </div>
      )}
    </section>
  );
}
