
import {
  BUSINESS_NAME,
  PRIMARY_LOCATION,
} from "@business/shared";

const metrics = [
  { title: "Today's Production", value: "—", unit: "Bricks", note: "Awaiting production records" },
  { title: "Inventory", value: "—", unit: "Items", note: "Awaiting stock records" },
  { title: "Today's Sales", value: "TZS —", unit: "Sales value", note: "Awaiting sales records" },
  { title: "Operating Expenses", value: "TZS —", unit: "Expenses", note: "Awaiting expense records" },
];

const activities = [
  "No production records available",
  "No sales transactions available",
  "No inventory movements available",
  "No pending approvals available",
];

export default function DashboardPage() {
  return (
    <main className="p-6 md:p-10">
      <header className="mb-8">
        <p className="text-sm font-medium text-emerald-700">
          BUSINESS OVERVIEW
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          Dashboard
        </h1>
        <p className="mt-2 text-slate-600">{BUSINESS_NAME}</p>
        <p className="text-sm text-slate-500">
          {PRIMARY_LOCATION.name}
        </p>
      </header>

      <section className="mb-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Operational Summary</h2>
          <span className="text-xs text-slate-500">Live data integration pending</span>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <div
              key={metric.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm font-medium text-slate-500">
                {metric.title}
              </p>
              <p className="mt-4 text-2xl font-bold">
                {metric.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {metric.unit}
              </p>
              <p className="mt-4 text-xs text-slate-400">
                {metric.note}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Recent Activity</h2>
          <p className="mt-1 text-sm text-slate-500">
            Latest business operations and transactions
          </p>

          <div className="mt-6 space-y-4">
            {activities.map((activity) => (
              <div
                key={activity}
                className="border-b border-slate-100 pb-4 text-sm text-slate-500 last:border-0"
              >
                {activity}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Management Overview</h2>
          <p className="mt-1 text-sm text-slate-500">
            Key areas requiring management attention
          </p>

          <div className="mt-6 space-y-4">
            {[
              ["Pending Approvals", "—"],
              ["Reporting Compliance", "—"],
              ["Inventory Alerts", "—"],
              ["Employee Submissions", "—"],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between border-b border-slate-100 pb-4 last:border-0"
              >
                <span className="text-sm text-slate-600">{label}</span>
                <span className="font-semibold">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
