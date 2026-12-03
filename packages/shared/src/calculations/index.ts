
export function calculateGoodProduction(
  quantityProduced: number,
  quantityRejected: number,
): number {
  if (quantityProduced < 0 || quantityRejected < 0) {
    throw new Error("Production quantities cannot be negative.");
  }

  if (quantityRejected > quantityProduced) {
    throw new Error("Rejected quantity cannot exceed produced quantity.");
  }

  return quantityProduced - quantityRejected;
}

export function calculateRejectionRate(
  quantityProduced: number,
  quantityRejected: number,
): number {
  if (quantityProduced < 0 || quantityRejected < 0) {
    throw new Error("Production quantities cannot be negative.");
  }

  if (quantityRejected > quantityProduced) {
    throw new Error("Rejected quantity cannot exceed produced quantity.");
  }

  if (quantityProduced === 0) return 0;

  return (quantityRejected / quantityProduced) * 100;
}

export function calculateInventoryBalance(
  openingBalance: number,
  movements: readonly number[],
): number {
  if (openingBalance < 0) {
    throw new Error("Opening balance cannot be negative.");
  }

  return movements.reduce((balance, movement) => {
    if (!Number.isFinite(movement)) {
      throw new Error("Inventory movements must be finite numbers.");
    }

    return balance + movement;
  }, openingBalance);
}

export function calculateLineTotal(
  quantity: number,
  unitPrice: number,
): number {
  if (quantity < 0 || unitPrice < 0) {
    throw new Error("Quantity and unit price cannot be negative.");
  }

  return quantity * unitPrice;
}
