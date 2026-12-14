import { useState } from "react";
import { Box } from "@mui/material";
import type { OrderDiscount, OrderItem } from "../../../types/orders";
import { fa, focusRing, tokens } from "../../../ui/tokens";
import useCountUp from "../../../hooks/useCountUp";
import OrdersGrid from "../../../components/dashboard/orders/OrdersGrid";
import OrdersActionsBox from "../../../components/dashboard/orders/OrdersActionsBox";

interface Props {
  tableId: number | null;
  items: OrderItem[];
  discount: OrderDiscount;
  onQuantityChange: (foodId: number, quantity: number) => void;
  onDescriptionChange: (foodId: number, description: string) => void;
  onRemoveItem: (foodId: number) => void;
  onDiscountChange: (discount: OrderDiscount) => void;
  onSubmit?: () => void;
}

const Orders = ({
  tableId,
  items,
  discount,
  onQuantityChange,
  onDescriptionChange,
  onRemoveItem,
  onDiscountChange,
  onSubmit,
}: Props) => {
  const [discountOpen, setDiscountOpen] = useState(false);

  const step = discount.type === "percent" ? 1 : 1000;

  const subtotal = items.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  );

  const discountAmount =
    discount.type === "percent"
      ? subtotal * (Math.min(100, Math.max(0, discount.value)) / 100)
      : Math.min(subtotal, Math.max(0, discount.value));

  const total = Math.max(0, subtotal - discountAmount);
  const animatedTotal = useCountUp(total);

  const canSubmit = tableId !== null && items.length > 0;
  const hasDiscount = discount.value > 0;

  const discountLabel = hasDiscount
    ? discount.type === "percent"
      ? `تخفیف ${fa(discount.value)}٪`
      : `تخفیف ${fa(discount.value)}`
    : "تخفیف";

  const stepDiscount = (direction: 1 | -1) => {
    const next = discount.value + direction * step;

    onDiscountChange({
      ...discount,
      value:
        discount.type === "percent"
          ? Math.min(100, Math.max(0, next))
          : Math.max(0, next),
    });
  };

  const glassChip = {
    width: 34,
    height: 34,
    color: "common.white",
    bgcolor: "rgba(255,255,255,0.16)",
    border: "1px solid rgba(255,255,255,0.3)",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.35)",
    transition: "background-color 200ms ease, border-color 200ms ease",
    "&:hover": {
      bgcolor: "rgba(255,255,255,0.28)",
      borderColor: "rgba(255,255,255,0.5)",
    },
    "&.Mui-disabled": {
      color: "rgba(255,255,255,0.3)",
      bgcolor: "rgba(255,255,255,0.06)",
      borderColor: "rgba(255,255,255,0.12)",
      boxShadow: "none",
    },
    ...focusRing,
  } as const;

  const stepperButton = {
    width: 20,
    height: 12,
    borderRadius: "5px",
    color: "common.white",
    bgcolor: "rgba(255,255,255,0.16)",
    border: "1px solid rgba(255,255,255,0.28)",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3)",
    transition: "background-color 150ms ease",
    "&:hover": { bgcolor: "rgba(255,255,255,0.3)" },
    "&:active": { bgcolor: "rgba(255,255,255,0.4)" },
    "&.Mui-disabled": {
      color: "rgba(255,255,255,0.28)",
      bgcolor: "rgba(255,255,255,0.05)",
      boxShadow: "none",
    },
  } as const;

  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        minWidth: 0,
        minHeight: 0,
        display: "flex",
        gap: 1.5,
        overflow: "hidden",
      }}
    >
      {/* Side Header / Future Options */}
      {/* <Header items={items} tableId={tableId} /> */}

      {/* Main Orders Section */}
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          bgcolor: tokens.surface,
          borderRadius: "26px",
          border: `1px solid ${tokens.border}`,
          boxShadow: "0 6px 20px rgba(20,48,45,0.08)",
        }}
      >
        {/* Order Items */}
        <OrdersGrid
          tableId={tableId}
          items={items}
          onDescriptionChange={onDescriptionChange}
          onQuantityChange={onQuantityChange}
          onRemoveItem={onRemoveItem}
        />

        {/* Discount / Total / Submit */}
        <OrdersActionsBox
          animatedTotal={animatedTotal}
          canSubmit={canSubmit}
          discount={discount}
          discountAmount={discountAmount}
          discountLabel={discountLabel}
          discountOpen={discountOpen}
          glassChip={glassChip}
          hasDiscount={hasDiscount}
          onDiscountChange={onDiscountChange}
          onSubmit={onSubmit}
          setDiscountOpen={setDiscountOpen}
          step={step}
          stepDiscount={stepDiscount}
          stepperButton={stepperButton}
        />
      </Box>
    </Box>
  );
};

export default Orders;
