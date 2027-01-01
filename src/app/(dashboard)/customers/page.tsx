import { Mail, ShieldCheck, ShieldAlert, AlertTriangle } from "lucide-react";
import { Card } from "@/components/card";
import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { AvatarPhoto } from "@/components/avatar-photo";
import { getUsers } from "@/lib/supabase/queries";
import { seedFromName, isWithinLastDays } from "@/lib/utils";

const PAGE_SIZE = 50;

function providerLabel(provider: string) {
  if (provider === "google") return "Google";
  if (provider === "email") return "Email";
  return provider;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });
}

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);

  let users: Awaited<ReturnType<typeof getUsers>>["users"] = [];
  let total = 0;
  let configError: string | null = null;
  try {
    ({ users, total } = await getUsers({ q: params.q, page, pageSize: PAGE_SIZE }));
  } catch (err) {
    configError = err instanceof Error ? err.message : "Could not load customers.";
  }

  if (configError) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight text-ink">Customers</h1>
        </div>
        <Card className="flex items-start gap-3 border-amber/30 bg-amber-wash">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber" />
          <div>
            <p className="font-medium text-ink">Customer accounts aren&apos;t set up yet</p>
            <p className="mt-1 text-sm text-ink-soft">{configError}</p>
          </div>
        </Card>
      </div>
    );
  }

  const newThisWeek = users.filter((u) => isWithinLastDays(u.createdAt, 7)).length;
  const googleCount = users.filter((u) => u.provider === "google").length;
  const verifiedCount = users.filter((u) => u.emailConfirmed || u.provider === "google").length;

  function hrefWithPage(targetPage: number) {
    const next = new URLSearchParams();
    if (params.q) next.set("q", params.q);
    next.set("page", String(targetPage));
    return `?${next.toString()}`;
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(total, page * PAGE_SIZE);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight text-ink">Customers</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {total} {total === 1 ? "account" : "accounts"} signed up on the storefront
          </p>
        </div>
        <form className="flex items-center gap-2" action="/customers">
          <input
            type="search"
            name="q"
            defaultValue={params.q}
            placeholder="Search name, email or phone…"
            className="w-64 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-brand/30"
          />
        </form>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total accounts" value={String(total)} accent="brand" />
        <StatCard label="New this week" value={String(newThisWeek)} accent="blue" />
        <StatCard label="Signed in with Google" value={String(googleCount)} accent="amber" />
        <StatCard label="Verified email" value={String(verifiedCount)} accent="brand" />
      </div>

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-120 border-collapse text-sm">
            <thead>
              <tr className="border-b border-border-soft text-left text-xs font-medium text-ink-faint">
                <th className="py-4 pl-6 font-medium">Customer</th>
                <th className="py-4 font-medium">Contact</th>
                <th className="py-4 font-medium">Signed in with</th>
                <th className="py-4 pl-6 font-medium">Verified</th>
                <th className="py-4 pr-6 pl-6 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-soft">
              {users.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-ink-soft">
                    No accounts yet — they&apos;ll show up here as people sign up on the storefront.
                  </td>
                </tr>
              )}
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="py-4 pl-6">
                    <div className="flex items-center gap-3">
                      {user.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.avatarUrl}
                          alt={user.name || user.email || "Customer"}
                          width={36}
                          height={36}
                          referrerPolicy="no-referrer"
                          className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-ink/8"
                        />
                      ) : (
                        <AvatarPhoto seed={seedFromName(user.name || user.email || user.id)} alt={user.name || "Customer"} size="sm" />
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-medium text-ink">{user.name || "—"}</p>
                        <p className="truncate text-xs text-ink-soft">{user.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 text-ink-soft">
                    <div className="flex flex-col gap-0.5">
                      {user.email && (
                        <span className="flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5" /> {user.email}
                        </span>
                      )}
                      {user.phone && <span>{user.phone}</span>}
                      {!user.email && !user.phone && "—"}
                    </div>
                  </td>
                  <td className="py-4 text-ink-soft">{providerLabel(user.provider)}</td>
                  <td className="py-4 pl-6">
                    {user.emailConfirmed || user.provider === "google" ? (
                      <StatusBadge status="Active" />
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber">
                        <ShieldAlert className="h-3.5 w-3.5" /> Unverified
                      </span>
                    )}
                  </td>
                  <td className="py-4 pr-6 pl-6 text-ink-soft">{formatDate(user.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {total > 0 && (
          <div className="flex flex-col gap-3 border-t border-border-soft px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-ink-soft">
              Showing {from} to {to} of {total} accounts
            </p>
            <div className="flex items-center gap-2">
              <a
                href={hrefWithPage(Math.max(1, page - 1))}
                aria-disabled={page <= 1}
                className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-ink-faint aria-disabled:pointer-events-none aria-disabled:opacity-50"
              >
                Previous
              </a>
              <a
                href={hrefWithPage(Math.min(totalPages, page + 1))}
                aria-disabled={page >= totalPages}
                className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-ink-soft hover:bg-ink/3 aria-disabled:pointer-events-none aria-disabled:opacity-50"
              >
                Next
              </a>
            </div>
          </div>
        )}
      </Card>

      <p className="flex items-center gap-1.5 text-xs text-ink-faint">
        <ShieldCheck className="h-3.5 w-3.5" />
        Accounts come straight from the storefront&apos;s sign-in system — nothing here is sample data.
      </p>
    </div>
  );
}
