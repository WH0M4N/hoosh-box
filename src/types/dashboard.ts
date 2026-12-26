import type { OrderDiscount, OrderItem } from "./orders";

export interface DashboardOutletContext {
  selectedTableId: number | null;
  onSelectTable: (tableId: number, defaultName: string) => void; // replaces the old one

  items: OrderItem[];
  discount: OrderDiscount;
  defaultTableName: string;
  tableNames: Record<number, string>;

  onQuantityChange: (foodId: number, quantity: number) => void;
  onDescriptionChange: (foodId: number, description: string) => void;
  onRemoveItem: (foodId: number) => void;
  onDiscountChange: (discount: OrderDiscount) => void;
  onOpenPayment: () => void;
  onOpenSplit: () => void;
  onRenameTable: (name: string) => void;
}
