import type { OrderDiscount, OrderItem } from "./orders";

export type SettlementMode = "settle" | "split";
export type DiscountType = "amount" | "percent";
export type PaymentMethod = "cash" | "card";
export type BillStatus = "unpaid" | "partial" | "settled";

export interface Payment {
  id: number;
  amount: number;
  method: PaymentMethod;
}

export interface Bill {
  id: number;
  name: string;
  allocations: Record<number, number>;
  discount: OrderDiscount;
  payments: Payment[];
}

export interface BillCalculations {
  subtotal: number;
  globalDiscount: number;
  discount: number;
  tax: number;
  total: number;
  paid: number;
  remaining: number;
  status: BillStatus;
  paidPercent: number;
}

export interface SettlementTotals {
  orderSubtotal: number;
  grandTotal: number;
  totalPaid: number;
  totalRemaining: number;
  paidPercent: number;
  unassignedQuantity: number;
  unassignedSubtotal: number;
  hasUnassignedItems: boolean;
  allItemsAssigned: boolean;
  allBillsPaid: boolean;
  hasPayments: boolean;
  canComplete: boolean;
  statusLine: string;
}

export interface SettlementDialogProps {
  open: boolean;
  mode: SettlementMode;
  tableId: number | null;
  items: OrderItem[];
  orderDiscount: OrderDiscount;
  taxRate?: number;
  onOrderDiscountChange?: (discount: OrderDiscount) => void;
  onClose: () => void;
}
