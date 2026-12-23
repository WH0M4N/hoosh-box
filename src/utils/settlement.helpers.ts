import type { Bill, BillStatus, PaymentMethod } from "../types/settlement";

export const emptyDiscount = {
  type: "amount",
  value: 0,
} as const;

export const BILL_COLORS = [
  "#2F7D6D",
  "#C2703D",
  "#5B6FD6",
  "#B24A7A",
  "#8A7A2B",
  "#3E8FB0",
];

export const methodLabel: Record<PaymentMethod, string> = {
  card: "کارت",
  cash: "نقدی",
};

export const formatNumber = (value: number) =>
  Math.round(value).toLocaleString("fa-IR");

export const formatPrice = (value: number) => `${formatNumber(value)} تومان`;

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const createBill = (
  id: number,
  allocations: Record<number, number> = {},
): Bill => ({
  id,
  name: "",
  allocations,
  discount: { ...emptyDiscount },
  payments: [],
});

export const getBillColor = (bill: Bill) =>
  BILL_COLORS[(bill.id - 1) % BILL_COLORS.length];

export const getBillDisplayName = (bill: Bill, index: number) =>
  bill.name.trim() || `فاکتور ${formatNumber(index + 1)}`;

export const getBillStatus = (paid: number, remaining: number): BillStatus => {
  if (paid > 0 && remaining === 0) return "settled";
  if (paid > 0) return "partial";
  return "unpaid";
};
