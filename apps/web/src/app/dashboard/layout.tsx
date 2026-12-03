
import Link from "next/link";
import type { ReactNode } from "react";

const navigation = [
  { name: "Overview", active: true },
  { name: "Production", active: false },
  { name: "Inventory", active: false },
  { name: "Sales", active: false },
  { name: "Purchases", active: false },
  { name: "Expenses", active: false },
  { name: "Employees", active: false },
  { name: "Approvals", active: false },
  { name: "Reports", active: false },
];

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-slate-950 text-white md:flex">
        <div className="border-b border-slate-800 px-6 py-7">
          <h2 className="text-lg font-bold">MADADI</h2>
          <p className="mt-1 text-xs text-slate-400">
            Building Materials & Manufacturing
          </p>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Main Menu
          </p>

          {navigation.map((item) => (
            <div key={item.name}>
              {item.active ? (
                <Link
                  href="/dashboard"
                  className="block rounded-lg bg-emerald-600 px-3 py-3 text-sm font-medium text-white"
                >
                  {item.name}
                </Link>
              ) : (
                <div className="flex items-center justify-between rounded-lg px-3 py-3 text-sm text-slate-400">
                  <span>{item.name}</span>
                  <span className="text-xs text-slate-600">
                    Soon
                  </span>
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-800 p-5">
          <p className="text-sm font-medium">Administrator</p>
          <p className="mt-1 text-xs text-slate-500">
            Business Management
          </p>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
          <p className="text-sm font-semibold text-slate-700">
            Madadi Operations Centre
          </p>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            Administrator
          </span>
        </header>

        {children}
      </div>
    </div>
  );
}
