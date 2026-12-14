
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ProductionEntryForm from "./ProductionEntryForm";

const { rpcMock } = vi.hoisted(() => ({
  rpcMock: vi.fn(),
}));

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    rpc: rpcMock,
  }),
}));

const props = {
  businessId: "business-test-id",
  locations: [
    {
      id: "location-test-id",
      name: "Madadi Vikindu Operations Centre",
      code: "VIK-001",
    },
  ],
  defaultDate: "2026-12-14",
};

function fillValidForm() {
  fireEvent.change(screen.getByPlaceholderText("e.g. 1000"), {
    target: { value: "100" },
  });

  fireEvent.change(screen.getByLabelText("Quantity", { selector: "#cement-quantity" }), {
    target: { value: "50" },
  });

  fireEvent.change(screen.getByLabelText("Quantity", { selector: "#sand-quantity" }), {
    target: { value: "120" },
  });

  fireEvent.change(screen.getByLabelText("Quantity", { selector: "#water-quantity" }), {
    target: { value: "25" },
  });
}

function submitForm() {
  const form = screen.getByRole("button", {
    name: "Submit Production Record",
  }).closest("form");

  if (!form) {
    throw new Error("Production form was not found.");
  }

  fireEvent.submit(form);
}

describe("ProductionEntryForm", () => {
  beforeEach(() => {
    rpcMock.mockReset();
  });

  it("renders the production form", () => {
    render(<ProductionEntryForm {...props} />);

    expect(
      screen.getByText("Production details"),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Actual material consumption"),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Submit Production Record",
      }),
    ).toBeInTheDocument();
  });

  it("calculates good bricks correctly", () => {
    render(<ProductionEntryForm {...props} />);

    fireEvent.change(screen.getByPlaceholderText("e.g. 1000"), {
      target: { value: "100" },
    });

    fireEvent.change(screen.getByLabelText("Rejected bricks"), {
      target: { value: "3" },
    });

    expect(screen.getByText("97")).toBeInTheDocument();
  });

  it("rejects invalid brick quantities without calling Supabase", () => {
    render(<ProductionEntryForm {...props} />);

    fillValidForm();

    fireEvent.change(screen.getByLabelText("Rejected bricks"), {
      target: { value: "101" },
    });

    submitForm();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please enter valid brick quantities.",
    );

    expect(rpcMock).not.toHaveBeenCalled();
  });

  it("rejects missing material consumption", () => {
    render(<ProductionEntryForm {...props} />);

    fireEvent.change(screen.getByPlaceholderText("e.g. 1000"), {
      target: { value: "100" },
    });

    submitForm();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Enter a valid positive quantity for cement.",
    );

    expect(rpcMock).not.toHaveBeenCalled();
  });

  it("submits valid production and material consumption", async () => {
    rpcMock.mockResolvedValue({
      data: "production-record-test-id",
      error: null,
    });

    render(<ProductionEntryForm {...props} />);

    fillValidForm();

    fireEvent.change(screen.getByLabelText("Rejected bricks"), {
      target: { value: "3" },
    });

    fireEvent.change(screen.getByPlaceholderText("e.g. Morning shift"), {
      target: { value: "Morning shift" },
    });

    submitForm();

    await waitFor(() => {
      expect(rpcMock).toHaveBeenCalledTimes(1);
    });

    expect(rpcMock).toHaveBeenCalledWith(
      "submit_production_record",
      {
        target_business_id: "business-test-id",
        target_location_id: "location-test-id",
        target_production_date: "2026-12-14",
        target_shift_label: "Morning shift",
        target_total_bricks: 100,
        target_rejected_bricks: 3,
        target_notes: null,
        target_material_usage: [
          { material: "cement", quantity: 50, unit: "kg" },
          { material: "sand", quantity: 120, unit: "kg" },
          { material: "water", quantity: 25, unit: "litres" },
        ],
      },
    );

    expect(
      await screen.findByText("Production submitted successfully"),
    ).toBeInTheDocument();
  });

  it("displays a Supabase submission error", async () => {
    rpcMock.mockResolvedValue({
      data: null,
      error: new Error("Database submission failed"),
    });

    render(<ProductionEntryForm {...props} />);

    fillValidForm();
    submitForm();

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent("Database submission failed");
  });

  it("handles a missing production record ID", async () => {
    rpcMock.mockResolvedValue({
      data: null,
      error: null,
    });

    render(<ProductionEntryForm {...props} />);

    fillValidForm();
    submitForm();

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent(
      "The server did not return a production record ID.",
    );
  });
});
