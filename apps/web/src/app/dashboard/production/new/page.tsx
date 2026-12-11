
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ProductionEntryForm from "./ProductionEntryForm";

export const instant = false;

type ProductionLocation = {
  id: string;
  name: string;
  code: string;
};

export default async function NewProductionPage() {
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
      .select("business_id, status")
      .eq("user_id", user.id)
      .eq("status", "active")
      .limit(1)
      .maybeSingle();

  if (membershipError) {
    console.error(
      "Production membership lookup failed:",
      membershipError.message
    );

    return (
      <main className="p-6 md:p-10">
        <h1 className="text-2xl font-bold">Record Production</h1>
        <p className="mt-3 text-red-600">
          Unable to verify your business membership right now. Please try
          again later or contact your administrator.
        </p>
      </main>
    );
  }

  if (!membership) {
    return (
      <main className="p-6 md:p-10">
        <h1 className="text-2xl font-bold">Record Production</h1>
        <p className="mt-3 text-red-600">
          No active business membership was found for your account. Please
          contact your administrator.
        </p>
      </main>
    );
  }

  const { data, error: locationError } = await supabase
    .from("locations")
    .select("id, name, code")
    .eq("business_id", membership.business_id)
    .eq("status", "active")
    .order("is_primary", { ascending: false });

  if (locationError) {
    console.error(
      "Production locations lookup failed:",
      locationError.message
    );
  }

  const locations = (data ?? []) as ProductionLocation[];

  if (locations.length === 0) {
    return (
      <main className="p-6 md:p-10">
        <h1 className="text-2xl font-bold">Record Production</h1>
        <p className="mt-3 text-red-600">
          No active production location is available.
          Please contact your administrator.
        </p>
      </main>
    );
  }

  const dateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Dar_es_Salaam",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  return (
    <main className="p-6 md:p-10">
      <div className="mb-8">
        <p className="text-sm font-medium text-emerald-700">
          PRODUCTION MANAGEMENT
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          Record Production
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Record daily solid brick production and actual material consumption.
        </p>
      </div>

      <ProductionEntryForm
        businessId={membership.business_id}
        locations={locations}
        defaultDate={dateParts}
      />
    </main>
  );
}
