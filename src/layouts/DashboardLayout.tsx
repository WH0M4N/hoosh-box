import { useState } from "react";
import { Outlet } from "react-router";
import { Box } from "@mui/material";
import Sidebar from "../features/sidebar/Sidebar";
import SettlementDialog from "../features/settlement/SettlementDialog";
import PaymentDialog from "../components/settlement/PaymentDialog";
import type { Food } from "../shared/types/Category";
import type { OrderDiscount, OrderItem } from "../types/orders";
import type { DashboardOutletContext } from "../types/dashboard";
import { getOrderTotals } from "../utils/orderTotals";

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
    updateOrder((items) =>
      items.some((item) => item.foodId === food.id)
        ? items.map((item) =>
            item.foodId === food.id
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          )
        : [
            ...items,
            {
              foodId: food.id,
              name: food.name,
              unitPrice: food.price,
              quantity: 1,
              description: "",
            },
          ],
    );

  const patchItem = (foodId: number, patch: Partial<OrderItem>) =>
    updateOrder((items) =>
      items.map((item) =>
        item.foodId === foodId ? { ...item, ...patch } : item,
      ),
    );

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
    onQuantityChange: (foodId, quantity) => {
      if (quantity >= 1) patchItem(foodId, { quantity });
    },
    onDescriptionChange: (foodId, description) =>
      patchItem(foodId, { description }),
    onRemoveItem: (foodId) =>
      updateOrder((items) => items.filter((item) => item.foodId !== foodId)),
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
