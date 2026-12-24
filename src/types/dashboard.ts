import type { OrderDiscount, OrderItem } from "./orders";

export interface DashboardOutletContext {
  selectedTableId: number | null;
  onSelectTable: (tableId: number) => void;

  items: OrderItem[];
  discount: OrderDiscount;

  onQuantityChange: (foodId: number, quantity: number) => void;
  onDescriptionChange: (foodId: number, description: string) => void;
  onRemoveItem: (foodId: number) => void;
  onDiscountChange: (discount: OrderDiscount) => void;
  onOpenPayment: () => void;
  onOpenSplit: () => void;
}
