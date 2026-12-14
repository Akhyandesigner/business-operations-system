
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

type ProductionRecord = {
  id: string;
  production_date: string;
  total_bricks: number;
  rejected_bricks: number;
  good_bricks: number;
  status: "submitted" | "approved" | "rejected" | "posted";
  submitted_at: string;
  submitted_by: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_notes: string | null;
  shift_label: string | null;
};

type MaterialUsage = {
  production_record_id: string;
  material: "cement" | "sand" | "water";
  quantity: number;
  unit: string;
};

type EmployeeProfile = {
  id: string;
  full_name: string | null;
};

const statusStyles: Record<ProductionRecord["status"], string> = {
  submitted: "bg-amber-100 text-amber-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800",
  posted: "bg-blue-100 text-blue-800",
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

  // 1. Get the user's active business membership.
  const { data: membership, error: membershipError } = await supabase
    .from("business_memberships")
    .select("business_id")
    .eq("user_id", user.id)
    .eq("status", "active")
    .limit(1)
    .maybeSingle();

  if (membershipError) {
    console.error("Membership lookup failed:", membershipError);

    return (
      <main className="mx-auto w-full max-w-7xl p-5 sm:p-6 lg:p-10">
        <h1 className="text-2xl font-bold">Production</h1>
        <p className="mt-3 text-red-600">
          Unable to load your business membership. Please try again later.
        </p>
      </main>
    );
  }

  if (!membership) {
    return (
      <main className="mx-auto w-full max-w-7xl p-5 sm:p-6 lg:p-10">
        <h1 className="text-2xl font-bold">Production</h1>
        <p className="mt-3 text-slate-600">
          No active business membership was found. Please contact your
          administrator.
        </p>
      </main>
    );
  }

  // 2. Load the latest production records.
  const { data, error } = await supabase
    .from("production_records")
    .select(
      "id, production_date, total_bricks, rejected_bricks, good_bricks, status, submitted_at, submitted_by, reviewed_by, reviewed_at, review_notes, shift_label"
    )
    .eq("business_id", membership.business_id)
    .order("production_date", { ascending: false })
    .order("submitted_at", { ascending: false })
    .limit(10);

  if (error) {
    console.error("Production records lookup failed:", error);

    return (
      <main className="mx-auto w-full max-w-7xl p-5 sm:p-6 lg:p-10">
        <h1 className="text-3xl font-bold">Production</h1>
        <p className="mt-3 text-red-600">
          Unable to load production records. Please try again later.
        </p>
      </main>
    );
  }

  const records = (data ?? []) as ProductionRecord[];
  const recordIds = records.map((record) => record.id);

  // 3. Load supporting data.
  let materialUsage: MaterialUsage[] = [];
  let profiles: EmployeeProfile[] = [];
  let supportingDataError = false;

  if (recordIds.length > 0) {
    const employeeIds = [
      ...new Set(
        records.flatMap((record) =>
          [record.submitted_by, record.reviewed_by].filter(
            (id): id is string => Boolean(id)
          )
        )
      ),
    ];

    const [materialsResult, profilesResult] = await Promise.all([
      supabase
        .from("production_material_usage")
        .select("production_record_id, material, quantity, unit")
        .eq("business_id", membership.business_id)
        .in("production_record_id", recordIds),

      supabase.rpc("get_business_profile_names", {
        target_business_id: membership.business_id,
        target_user_ids: employeeIds,
      }),
    ]);

    if (materialsResult.error) {
      console.error("Material usage lookup failed:", materialsResult.error);
      supportingDataError = true;
    } else {
      materialUsage = (materialsResult.data ?? []) as MaterialUsage[];
    }

    if (profilesResult.error) {
      console.error("Employee profiles lookup failed:", profilesResult.error);
      supportingDataError = true;
    } else {
      profiles = (profilesResult.data ?? []) as EmployeeProfile[];
    }
  }

  // 4. Prepare employee names.
  const profileNames = new Map(
    profiles.map((profile) => [
      profile.id,
      profile.full_name || "Unnamed employee",
    ])
  );

  // 5. Group materials by production record.
  const materialsByRecord = new Map<string, MaterialUsage[]>();

  for (const material of materialUsage) {
    const existing =
      materialsByRecord.get(material.production_record_id) ?? [];

    existing.push(material);
    materialsByRecord.set(material.production_record_id, existing);
  }

  // 6. Calculate production summaries.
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

  // 7. Date formatting.
  const formatDateTime = (value: string) =>
    new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Africa/Dar_es_Salaam",
    }).format(new Date(value));

  return (
    <main className="mx-auto w-full max-w-7xl p-5 sm:p-6 lg:p-10">
      {/* Page header */}
      <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-700">
            OPERATIONS MANAGEMENT
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Production
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Monitor solid brick production, material consumption and approvals.
          </p>
        </div>

        <Link
          href="/dashboard/production/new"
          className="inline-flex shrink-0 items-center justify-center rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          + Record Production
        </Link>
      </header>

      {/* Production summary */}
      <section className="mb-8 grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Good Bricks",
            value: totalGood.toLocaleString(),
            note: "Latest 10 records",
          },
          {
            label: "Rejected Bricks",
            value: totalRejected.toLocaleString(),
            note: "Latest 10 records",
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
            className="flex h-full min-h-36 flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm font-medium text-slate-500">
              {metric.label}
            </p>

            <p className="mt-4 text-2xl font-bold tabular-nums">
              {metric.value}
            </p>

            <p className="mt-auto pt-2 text-xs text-slate-400">
              {metric.note}
            </p>
          </div>
        ))}
      </section>

      {/* Production records */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h2 className="text-lg font-semibold">
              Recent Production Records
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Latest 10 production submissions
            </p>
          </div>

          <Link
            href="/dashboard/production/history"
            className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
          >
            View all records →
          </Link>
        </div>

        {supportingDataError && (
          <div className="border-b border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Some employee or material details could not be loaded. Check the
            server terminal for the specific lookup error.
          </div>
        )}

        {records.length === 0 ? (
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
          <div className="divide-y divide-slate-100">
            {records.map((record) => {
              const materials = materialsByRecord.get(record.id) ?? [];

              return (
                <article key={record.id} className="p-5 sm:p-6">
                  {/* Record heading */}
                  <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-semibold text-slate-900">
                          {new Date(
                            `${record.production_date}T12:00:00`
                          ).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            timeZone: "Africa/Dar_es_Salaam",
                          })}
                        </h3>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyles[record.status]}`}
                        >
                          {record.status}
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-slate-500">
                        {record.shift_label || "No shift specified"}
                      </p>
                    </div>

                    <div className="min-w-0 text-sm text-slate-500 sm:text-right">
                      Submitted by{" "}
                      <span className="break-words font-medium text-slate-800">
                        {profileNames.get(record.submitted_by) ||
                          "Unknown employee"}
                      </span>

                      <p className="mt-1 text-xs">
                        {formatDateTime(record.submitted_at)}
                      </p>
                    </div>
                  </div>

                  {/* Brick quantities */}
                  <div className="mt-5 grid grid-cols-3 gap-3 sm:max-w-xl sm:gap-4">
                    {[
                      ["Total", record.total_bricks, "text-slate-900"],
                      ["Good", record.good_bricks, "text-emerald-700"],
                      ["Rejected", record.rejected_bricks, "text-red-600"],
                    ].map(([label, value, color]) => (
                      <div
                        key={String(label)}
                        className="rounded-lg bg-slate-50 px-3 py-3 sm:px-4"
                      >
                        <p className="text-xs text-slate-500">
                          {label}
                        </p>

                        <p
                          className={`mt-1 text-base font-semibold tabular-nums sm:text-lg ${color}`}
                        >
                          {Number(value).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Material consumption */}
                  <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-4 sm:p-5">
                    <h4 className="text-sm font-semibold text-slate-700">
                      Material Consumption
                    </h4>

                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      {(["cement", "sand", "water"] as const).map((name) => {
                        const material = materials.find(
                          (item) => item.material === name
                        );

                        return (
                          <div
                            key={name}
                            className="rounded-lg bg-white px-4 py-3"
                          >
                            <p className="text-xs capitalize text-slate-500">
                              {name}
                            </p>

                            <p className="mt-1 font-semibold text-slate-800">
                              {material
                                ? `${Number(material.quantity).toLocaleString()} ${material.unit}`
                                : "Not available"}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Review information */}
                  {record.reviewed_by && (
                    <div className="mt-4 flex flex-col gap-1 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
                      Reviewed by{" "}

                      <span>
                        <span className="font-medium text-slate-800">
                          {profileNames.get(record.reviewed_by) ||
                            "Unknown reviewer"}
                        </span>

                        {record.reviewed_at && (
                          <span>
                            {" "}· {formatDateTime(record.reviewed_at)}
                          </span>
                        )}
                      </span>
                    </div>
                  )}

                  {record.review_notes && (
                    <p className="mt-4 rounded-lg border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-600">
                      Review note: {record.review_notes}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
