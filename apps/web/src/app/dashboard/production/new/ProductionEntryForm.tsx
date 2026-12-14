
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type ProductionLocation = {
  id: string;
  name: string;
  code: string;
};

type Props = {
  businessId: string;
  locations: ProductionLocation[];
  defaultDate: string;
};

type MaterialName = "cement" | "sand" | "water";

type MaterialInput = {
  material: MaterialName;
  quantity: string;
  unit: string;
};

const initialMaterials: MaterialInput[] = [
  { material: "cement", quantity: "", unit: "kg" },
  { material: "sand", quantity: "", unit: "kg" },
  { material: "water", quantity: "", unit: "litres" },
];

export default function ProductionEntryForm({
  businessId,
  locations,
  defaultDate,
}: Props) {
  const [supabase] = useState(() => createClient());

  const [locationId, setLocationId] = useState(locations[0]?.id ?? "");
  const [productionDate, setProductionDate] = useState(defaultDate);
  const [shiftLabel, setShiftLabel] = useState("");
  const [totalBricks, setTotalBricks] = useState("");
  const [rejectedBricks, setRejectedBricks] = useState("0");
  const [notes, setNotes] = useState("");
  const [materials, setMaterials] =
    useState<MaterialInput[]>(initialMaterials);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const goodBricks = useMemo(() => {
    const total = Number(totalBricks);
    const rejected = Number(rejectedBricks);

    if (
      !Number.isSafeInteger(total) ||
      !Number.isSafeInteger(rejected) ||
      total < 0 ||
      rejected < 0 ||
      rejected > total
    ) {
      return 0;
    }

    return total - rejected;
  }, [totalBricks, rejectedBricks]);

  function updateMaterial(
    material: MaterialName,
    field: "quantity" | "unit",
    value: string
  ) {
    setMaterials((current) =>
      current.map((item) =>
        item.material === material
          ? { ...item, [field]: value }
          : item
      )
    );
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setErrorMessage("");
    setSuccess(false);

    const total = Number(totalBricks);
    const rejected = Number(rejectedBricks);

    if (!locationId) {
      setErrorMessage("Please select a production location.");
      return;
    }

    if (!productionDate) {
      setErrorMessage("Please select the production date.");
      return;
    }

    if (
      !Number.isSafeInteger(total) ||
      total <= 0 ||
      !Number.isSafeInteger(rejected) ||
      rejected < 0 ||
      rejected > total
    ) {
      setErrorMessage("Please enter valid brick quantities.");
      return;
    }

    for (const item of materials) {
      const quantity = Number(item.quantity);

      if (!Number.isFinite(quantity) || quantity <= 0) {
        setErrorMessage(
          `Enter a valid positive quantity for ${item.material}.`
        );
        return;
      }

      if (!item.unit.trim() || item.unit.trim().length > 30) {
        setErrorMessage(
          `Enter a valid measurement unit for ${item.material}.`
        );
        return;
      }
    }

    setSubmitting(true);

    try {
      const { data, error } = await supabase.rpc(
        "submit_production_record",
        {
          target_business_id: businessId,
          target_location_id: locationId,
          target_production_date: productionDate,
          target_shift_label: shiftLabel.trim() || null,
          target_total_bricks: total,
          target_rejected_bricks: rejected,
          target_notes: notes.trim() || null,
          target_material_usage: materials.map((item) => ({
            material: item.material,
            quantity: Number(item.quantity),
            unit: item.unit.trim(),
          })),
        }
      );

      if (error) {
        throw error;
      }

      if (!data) {
        throw new Error(
          "The server did not return a production record ID."
        );
      }

      setSuccess(true);
      setTotalBricks("");
      setRejectedBricks("0");
      setShiftLabel("");
      setNotes("");
      setMaterials(initialMaterials);
    } catch (error) {
      console.error("Production submission failed:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to submit production. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <section className="max-w-3xl rounded-xl border border-emerald-200 bg-white p-8 shadow-sm">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-700">
          ✓
        </div>

        <h2 className="text-xl font-bold text-slate-900">
          Production submitted successfully
        </h2>

        <p className="mt-2 text-sm text-slate-600">
          Your production record and material consumption have
          been saved. The record is awaiting approval.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setSuccess(false)}
            className="rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Record Another Batch
          </button>

          <Link
            href="/dashboard/production"
            className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            View Production
          </Link>
        </div>
      </section>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-4xl space-y-8"
    >
      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {errorMessage}
        </div>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">
          Production details
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Enter the details of the solid brick production batch.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="production-location" className="mb-2 block text-sm font-medium">
              Production location
            </label>

            <select
              id="production-location"
              value={locationId}
              onChange={(event) => setLocationId(event.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm"
            >
              {locations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name} ({location.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="production-date" className="mb-2 block text-sm font-medium">
              Production date
            </label>

            <input
              id="production-date"
              type="date"
              value={productionDate}
              onChange={(event) => setProductionDate(event.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Shift
            </label>

            <input
              type="text"
              value={shiftLabel}
              onChange={(event) => setShiftLabel(event.target.value)}
              maxLength={100}
              placeholder="e.g. Morning shift"
              className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Product
            </label>

            <input
              value="5-inch solid brick"
              readOnly
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-sm"
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">
          Brick quantities
        </h2>

        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="total-bricks" className="mb-2 block text-sm font-medium">
              Total bricks produced
            </label>

            <input
              id="total-bricks"
              type="number"
              min="1"
              step="1"
              value={totalBricks}
              onChange={(event) => setTotalBricks(event.target.value)}
              required
              placeholder="e.g. 1000"
              className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="rejected-bricks" className="mb-2 block text-sm font-medium">
              Rejected bricks
            </label>

            <input
              id="rejected-bricks"
              type="number"
              min="0"
              step="1"
              max={totalBricks || undefined}
              value={rejectedBricks}
              onChange={(event) => setRejectedBricks(event.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Good bricks
            </label>

            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-3 text-lg font-bold text-emerald-800">
              {goodBricks.toLocaleString()}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Calculated automatically
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">
          Actual material consumption
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Enter the quantities actually used for this batch.
          There is no fixed recipe.
        </p>

        <div className="mt-6 space-y-5">
          {materials.map((item) => (
            <div
              key={item.material}
              className="grid gap-4 sm:grid-cols-[1fr_1fr_1fr] sm:items-end"
            >
              <div>
                <label className="mb-2 block text-sm font-medium capitalize">
                  {item.material}
                </label>

                <p className="text-xs text-slate-500">
                  Material consumed
                </p>
              </div>

              <div>
                <label
                  className="mb-2 block text-sm font-medium"
                  htmlFor={`${item.material}-quantity`}
                >
                  Quantity
                </label>

                <input
                  id={`${item.material}-quantity`}
                  type="number"
                  min="0.001"
                  step="any"
                  value={item.quantity}
                  onChange={(event) =>
                    updateMaterial(
                      item.material,
                      "quantity",
                      event.target.value
                    )
                  }
                  required
                  placeholder="Enter quantity"
                  className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm"
                />
              </div>

              <div>
                <label
                  className="mb-2 block text-sm font-medium"
                  htmlFor={`${item.material}-unit`}
                >
                  Unit
                </label>

                <input
                  id={`${item.material}-unit`}
                  type="text"
                  value={item.unit}
                  onChange={(event) =>
                    updateMaterial(
                      item.material,
                      "unit",
                      event.target.value
                    )
                  }
                  maxLength={30}
                  required
                  placeholder="e.g. kg, bags, litres"
                  className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">
          Additional notes
        </h2>

        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={4}
          maxLength={2000}
          placeholder="Enter any production observations, issues or comments..."
          className="mt-4 w-full rounded-lg border border-slate-300 px-3 py-3 text-sm"
        />
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href="/dashboard/production"
          className="rounded-lg border border-slate-300 px-6 py-3 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Submit Production Record"}
        </button>
      </div>
    </form>
  );
}
