import type { OrderDiscount, OrderItem } from "./orders";
import type { OrderItemCustomization } from "../shared/types/Category";

export interface DashboardOutletContext {
  selectedTableId: number | null;
  onSelectTable: (tableId: number, defaultName: string) => void;

  items: OrderItem[];
  discount: OrderDiscount;
  defaultTableName: string;
  tableNames: Record<number, string>;

  onQuantityChange: (itemId: string, quantity: number) => void;
  onDescriptionChange: (itemId: string, description: string) => void;
  onRemoveItem: (itemId: string) => void;

  onDiscountChange: (discount: OrderDiscount) => void;
  onOpenPayment: () => void;
  onOpenSplit: () => void;
  onRenameTable: (name: string) => void;

  onUpdateItemCustomization: (
    itemId: string,
    customization: OrderItemCustomization,
    applyToQuantity: number,
  ) => void;
}
