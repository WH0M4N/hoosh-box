import { useState } from "react";
import { Outlet } from "react-router";
import { Box } from "@mui/material";
import Sidebar from "../features/sidebar/Sidebar";
import SettlementDialog from "../features/settlement/SettlementDialog";
import PaymentDialog from "../components/settlement/PaymentDialog";
import type { Food, OrderItemCustomization } from "../shared/types/Category";
import type { OrderDiscount, OrderItem } from "../types/orders";
import type { DashboardOutletContext } from "../types/dashboard";
import { getOrderTotals } from "../utils/orderTotals";
import { createDefaultCustomization } from "../utils/foodCustomization";

const defaultDiscount: OrderDiscount = { type: "amount", value: 0 };

const without = <T,>(record: Record<number, T>, key: number) => {
  const next = { ...record };
  delete next[key];
  return next;
};

const DashboardLayout = () => {
  const [selectedTableId, setSelectedTableId] = useState<number | null>(null);
  const [defaultTableName, setDefaultTableName] = useState("");
  const [tableNames, setTableNames] = useState<Record<number, string>>({});
  const [ordersByTable, setOrdersByTable] = useState<
    Record<number, OrderItem[]>
  >({});
  const [discountsByTable, setDiscountsByTable] = useState<
    Record<number, OrderDiscount>
  >({});
  const [settlementOpen, setSettlementOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);

  const selectedItems =
    selectedTableId !== null ? (ordersByTable[selectedTableId] ?? []) : [];
  const selectedDiscount =
    selectedTableId !== null
      ? (discountsByTable[selectedTableId] ?? defaultDiscount)
      : defaultDiscount;
  const { total } = getOrderTotals(selectedItems, selectedDiscount);

  const updateOrder = (update: (items: OrderItem[]) => OrderItem[]) => {
    if (selectedTableId === null) return;
    setOrdersByTable((previous) => ({
      ...previous,
      [selectedTableId]: update(previous[selectedTableId] ?? []),
    }));
  };

  /** Frees a finished table: order, discount and custom name all reset. */
  const closeTable = (tableId: number) => {
    setOrdersByTable((previous) => without(previous, tableId));
    setDiscountsByTable((previous) => without(previous, tableId));
    setTableNames((previous) => without(previous, tableId));
  };

  const handleRenameTable = (name: string) => {
    if (selectedTableId === null) return;
    setTableNames((previous) =>
      name
        ? { ...previous, [selectedTableId]: name }
        : without(previous, selectedTableId),
    );
  };

  const handleAddFood = (food: Food) =>
    updateOrder((items) => {
      const existing = items.find(
        (item) =>
          item.foodId === food.id &&
          item.customization.removedIngredientIds.length === 0 &&
          Object.keys(item.customization.selectedOptions).length === 0,
      );

      if (existing) {
        return items.map((item) =>
          item.id === existing.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [
        ...items,
        {
          id: crypto.randomUUID(),
          foodId: food.id,
          name: food.name,
          unitPrice: food.price,
          quantity: 1,
          description: "",
          customization: createDefaultCustomization(food),
        },
      ];
    });

  const patchItem = (itemId: string, patch: Partial<OrderItem>) =>
    updateOrder((items) =>
      items.map((item) => (item.id === itemId ? { ...item, ...patch } : item)),
    );
  const handleUpdateItemCustomization = (
    itemId: string,
    customization: OrderItemCustomization,
    applyToQuantity: number,
  ) => {
    updateOrder((items) => {
      const target = items.find((item) => item.id === itemId);

      if (!target || applyToQuantity < 1 || applyToQuantity > target.quantity) {
        return items;
      }

      const remainingQuantity = target.quantity - applyToQuantity;

      if (remainingQuantity === 0) {
        return items.map((item) =>
          item.id === itemId ? { ...item, customization } : item,
        );
      }

      return [
        ...items.map((item) =>
          item.id === itemId ? { ...item, quantity: remainingQuantity } : item,
        ),
        {
          ...target,
          id: crypto.randomUUID(),
          quantity: applyToQuantity,
          customization,
        },
      ];
    });
  };

  const handleDiscountChange = (discount: OrderDiscount) => {
    if (selectedTableId === null) return;
    setDiscountsByTable((previous) => ({
      ...previous,
      [selectedTableId]: discount,
    }));
  };

  const outletContext: DashboardOutletContext = {
    selectedTableId,
    onSelectTable: (tableId, defaultName) => {
      setSelectedTableId(tableId);
      setDefaultTableName(defaultName);
    },
    defaultTableName,
    tableNames,
    onRenameTable: handleRenameTable,
    items: selectedItems,
    discount: selectedDiscount,
    onQuantityChange: (itemId, quantity) => {
      if (quantity >= 1) patchItem(itemId, { quantity });
    },

    onDescriptionChange: (itemId, description) =>
      patchItem(itemId, { description }),

    onRemoveItem: (itemId) =>
      updateOrder((items) => items.filter((item) => item.id !== itemId)),

    onUpdateItemCustomization: handleUpdateItemCustomization,
    onDiscountChange: handleDiscountChange,
    onOpenPayment: () => setPaymentOpen(true),
    onOpenSplit: () => {
      if (selectedItems.length > 0) setSettlementOpen(true);
    },
  };

  return (
    <>
      <Box
        className="app-layout"
        sx={{
          direction: "rtl",
          width: "100%",
          height: "100dvh",
          display: "grid",
          gridTemplateColumns: "480px minmax(0, 1fr)",
          overflow: "hidden",
          bgcolor: "#E9EEEC",
        }}
      >
        <Sidebar onAddFood={handleAddFood} />

        <Box
          className="main-layout"
          sx={{ minWidth: 0, minHeight: 0, overflow: "hidden" }}
        >
          <Box
            component="main"
            className="page-content"
            sx={{
              width: "100%",
              height: "100%",
              minWidth: 0,
              minHeight: 0,
              p: 1,
              overflow: "hidden",
            }}
          >
            <Outlet context={outletContext} />
          </Box>
        </Box>
      </Box>

      <PaymentDialog
        open={paymentOpen}
        title="تسویه سفارش"
        remaining={total}
        onClose={() => setPaymentOpen(false)}
        onConfirm={({ amount, method }) => {
          console.log({ tableId: selectedTableId, amount, method });
          // Only a full payment finishes the table.
          if (selectedTableId !== null && amount >= total)
            closeTable(selectedTableId);
          setPaymentOpen(false);
        }}
      />

      <SettlementDialog
        open={settlementOpen}
        mode="split"
        tableId={selectedTableId}
        items={selectedItems}
        orderDiscount={selectedDiscount}
        onOrderDiscountChange={handleDiscountChange}
        onClose={() => setSettlementOpen(false)}
      />
    </>
  );
};

export default DashboardLayout;
