import type { OrderItemCustomization } from "../shared/types/Category";

export type DiscountType = "amount" | "percent";

export interface OrderItem {
  id: string;
  foodId: number;
  name: string;
  unitPrice: number;
  quantity: number;
  description: string;
  customization: OrderItemCustomization;
}

export interface OrderDiscount {
  type: DiscountType;
  value: number;
}
