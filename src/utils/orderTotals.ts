import type { OrderDiscount, OrderItem } from "../types/orders";

/** Fixed tax in toman, added once per order. */
export const TAX_AMOUNT = 20_000;

export const getOrderTotals = (items: OrderItem[], discount: OrderDiscount) => {
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const value = Math.max(0, discount.value);
  const discountAmount =
    discount.type === "percent"
      ? Math.round((subtotal * Math.min(100, value)) / 100)
      : Math.min(subtotal, value);
  const tax = items.length > 0 ? TAX_AMOUNT : 0;

  return {
    subtotal,
    discountAmount,
    tax,
    total: subtotal - discountAmount + tax,
  };
};
