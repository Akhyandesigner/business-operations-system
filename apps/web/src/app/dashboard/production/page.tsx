
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {connection } from "next/server";


export const instant = false;

type ProductionRecord = {
  id: string;
  production_date: string;
  total_bricks: number;
  rejected_bricks: number;
  good_bricks: number;
  status: "submitted" | "approved" | "rejected" | "posted";
  submitted_at: string;
  shift_label: string | null;
};

export default async function ProductionPage() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: membership, error: membershipError } =
    await supabase
      .from("business_memberships")
      .select("business_id")
      .eq("user_id", user.id)
      .eq("status", "active")
      .limit(1)
      .maybeSingle();

  if (membershipError) {
    console.error("Membership lookup failed:", membershipError.message);
  }

  if (!membership) {
    return (
      <main className="p-6 md:p-10">
        <h1 className="text-2xl font-bold">Production</h1>
        <p className="mt-3 text-slate-600">
          No active business membership was found for your account.
          Please contact your administrator.
        </p>
      </main>
    );
  }

  const { data, error } = await supabase
    .from("production_records")
    .select(
      "id, production_date, total_bricks, rejected_bricks, good_bricks, status, submitted_at, shift_label"
    )
    .eq("business_id", membership.business_id)
    .order("production_date", { ascending: false })
    .limit(10);

  if (error) {
    console.error("Production records lookup failed:", error.message);
  }

  const records = (data ?? []) as ProductionRecord[];

  const totalGood = records.reduce(
    (sum, record) => sum + record.good_bricks,
    0
  );

  const totalRejected = records.reduce(
    (sum, record) => sum + record.rejected_bricks,
    0
  );

  const pendingCount = records.filter(
    (record) => record.status === "submitted"
  ).length;

  const approvedCount = records.filter(
    (record) => record.status === "approved"
  ).length;

  return (
    <main className="p-6 md:p-10">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-700">
            OPERATIONS MANAGEMENT
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Production
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Monitor solid brick production and submission records.
          </p>
        </div>

        <Link
          href="/dashboard/production/new"
          className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          + Record Production
        </Link>
      </header>

      <section className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Good Bricks",
            value: totalGood.toLocaleString(),
            note: "From latest 10 records",
          },
          {
            label: "Rejected Bricks",
            value: totalRejected.toLocaleString(),
            note: "From latest 10 records",
          },
          {
            label: "Pending Approval",
            value: pendingCount.toString(),
            note: "Awaiting review",
          },
          {
            label: "Approved Records",
            value: approvedCount.toString(),
            note: "Latest 10 records",
          },
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm font-medium text-slate-500">
              {metric.label}
            </p>
            <p className="mt-4 text-2xl font-bold">
              {metric.value}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              {metric.note}
            </p>
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">
              Recent Production Records
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              The latest 10 production submissions
            </p>
          </div>

          <Link
            href="/dashboard/production/history"
            className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
          >
            View all records →
          </Link>
        </div>

        {error ? (
          <div className="p-6 text-sm text-red-600">
            Unable to load production records. Please try again later.
          </div>
        ) : records.length === 0 ? (
          <div className="p-10 text-center">
            <h3 className="font-semibold text-slate-800">
              No production records yet
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Start by recording your first solid brick production batch.
            </p>
            <Link
              href="/dashboard/production/new"
              className="mt-5 inline-flex rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Record First Production
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Shift</th>
                  <th className="px-6 py-4">Total</th>
                  <th className="px-6 py-4">Good</th>
                  <th className="px-6 py-4">Rejected</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-6 py-4">
                      {record.production_date}
                    </td>
                    <td className="px-6 py-4">
                      {record.shift_label || "—"}
                    </td>
                    <td className="px-6 py-4">
                      {record.total_bricks.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 font-medium text-emerald-700">
                      {record.good_bricks.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-red-600">
                      {record.rejected_bricks.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-700">
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
