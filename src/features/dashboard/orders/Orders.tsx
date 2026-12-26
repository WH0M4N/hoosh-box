import { Box, Typography } from "@mui/material";
import type { OrderDiscount, OrderItem } from "../../../types/orders";
import { tokens } from "../../../ui/tokens";
import useCountUp from "../../../hooks/useCountUp";
import OrdersGrid from "../../../components/dashboard/orders/OrdersGrid";
import OrdersActionsBox from "../../../components/dashboard/orders/OrdersActionsBox";
import { getOrderTotals } from "../../../utils/orderTotals";
import TableTitle from "../../../components/dashboard/orders/TableTitle";
import type {
  Food,
  OrderItemCustomization,
} from "../../../shared/types/Category";
import { useMemo, useState } from "react";
import { categories } from "../../../data/categories";
import ItemCustomizationDialog from "../../../components/dashboard/orders/ItemCustomizationDialog";

interface Props {
  tableId: number | null;
  defaultTableName: string;
  tableNames: Record<number, string>;
  onRenameTable: (name: string) => void;
  items: OrderItem[];
  discount: OrderDiscount;
  onQuantityChange: (itemId: string, quantity: number) => void;
  onDescriptionChange: (itemId: string, description: string) => void;
  onRemoveItem: (itemId: string) => void;
  onDiscountChange: (discount: OrderDiscount) => void;
  onSubmit?: () => void;
  onOpenPayment: () => void;
  onOpenSplit: () => void;
  onUpdateItemCustomization: (
    itemId: string,
    customization: OrderItemCustomization,
    applyToQuantity: number,
  ) => void;
}

const panelSx = {
  bgcolor: tokens.surface,
  borderRadius: "22px",
  border: `1px solid ${tokens.border}`,
  boxShadow: "0 3px 14px rgba(20,48,45,0.045)",
};

const Orders = (props: Props) => {
  const { tableId, items, discount } = props;
  const { subtotal, discountAmount, tax, total } = getOrderTotals(
    items,
    discount,
  );
  const animatedTotal = useCountUp(total);

  const [customizingItemId, setCustomizingItemId] = useState<string | null>(
    null,
  );

  const foodsById = useMemo(
    () =>
      Object.fromEntries(
        categories.flatMap((category) =>
          category.foods.map((food) => [food.id, food]),
        ),
      ) as Record<number, Food>,
    [],
  );

  const customizingItem =
    items.find((item) => item.id === customizingItemId) ?? null;

  const customizingFood = customizingItem
    ? (foodsById[customizingItem.foodId] ?? null)
    : null;

  return (
    <>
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
        <Box
          sx={{
            ...panelSx,
            flex: 1,
            minWidth: 0,
            minHeight: 0,
            display: "flex",
            overflow: "hidden",
          }}
        >
          <OrdersGrid
            tableId={tableId}
            items={items}
            onDescriptionChange={props.onDescriptionChange}
            onQuantityChange={props.onQuantityChange}
            onRemoveItem={props.onRemoveItem}
            foodsById={foodsById}
            onCustomize={setCustomizingItemId}
          />
        </Box>

        <Box sx={{ width: 320, flexShrink: 0, minHeight: 0, display: "flex" }}>
          <OrdersActionsBox
            tableTitle={
              tableId === null ? (
                <Typography
                  sx={{ fontSize: 15, fontWeight: 900, color: tokens.text }}
                >
                  خلاصه سفارش
                </Typography>
              ) : (
                <TableTitle
                  key={tableId}
                  defaultName={props.defaultTableName}
                  customName={props.tableNames[tableId]}
                  onRename={props.onRenameTable}
                />
              )
            }
            tax={tax}
            subtotal={subtotal}
            discount={discount}
            discountAmount={discountAmount}
            animatedTotal={animatedTotal}
            canSubmit={tableId !== null && items.length > 0}
            onDiscountChange={props.onDiscountChange}
            onSubmit={props.onSubmit}
            onOpenPayment={props.onOpenPayment}
            onOpenSplit={props.onOpenSplit}
          />
        </Box>
      </Box>

      <ItemCustomizationDialog
        open={Boolean(customizingItem)}
        food={customizingFood}
        quantity={customizingItem?.quantity ?? 1}
        value={customizingItem?.customization ?? null}
        onClose={() => setCustomizingItemId(null)}
        onSave={(customization, applyToQuantity) => {
          if (!customizingItem) return;

          props.onUpdateItemCustomization(
            customizingItem.id,
            customization,
            applyToQuantity,
          );

          setCustomizingItemId(null);
        }}
      />
    </>
  );
};

export default Orders;
