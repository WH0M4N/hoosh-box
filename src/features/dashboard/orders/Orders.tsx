import { Box } from "@mui/material";
import type { OrderDiscount, OrderItem } from "../../../types/orders";
import { tokens } from "../../../ui/tokens";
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
  onOpenPayment: () => void;
  onOpenSplit: () => void;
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
  onOpenPayment,
  onOpenSplit,
}: Props) => {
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
      {/* Products */}
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          minHeight: 0,
          display: "flex",
          overflow: "hidden",
          bgcolor: tokens.surface,
          borderRadius: "22px",
          border: `1px solid ${tokens.border}`,
          boxShadow: "0 3px 14px rgba(20,48,45,0.045)",
        }}
      >
        <OrdersGrid
          tableId={tableId}
          items={items}
          onDescriptionChange={onDescriptionChange}
          onQuantityChange={onQuantityChange}
          onRemoveItem={onRemoveItem}
        />
      </Box>

      {/* Order summary */}
      <Box
        sx={{
          width: 320,
          flexShrink: 0,
          minHeight: 0,
          display: "flex",
        }}
      >
        <OrdersActionsBox
          subtotal={subtotal}
          discount={discount}
          discountAmount={discountAmount}
          animatedTotal={animatedTotal}
          canSubmit={canSubmit}
          onDiscountChange={onDiscountChange}
          onSubmit={onSubmit}
          onOpenPayment={onOpenPayment}
          onOpenSplit={onOpenSplit}
        />
      </Box>
    </Box>
  );
};

export default Orders;
