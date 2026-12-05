export type DiscountType = "amount" | "percent";

export interface OrderItem {
  foodId: number;
  name: string;
  unitPrice: number;
  quantity: number;
  description: string;
}

export interface OrderDiscount {
  type: DiscountType;
  value: number;
}
