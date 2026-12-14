import { useState } from "react";
import { Outlet } from "react-router";
import { Box } from "@mui/material";
import Sidebar from "../features/sidebar/Sidebar";
import type { Food } from "../shared/types/Category";
import type { OrderDiscount, OrderItem } from "../types/orders";
import type { DashboardOutletContext } from "../types/dashboard";

const defaultDiscount: OrderDiscount = {
  type: "amount",
  value: 0,
};

const DashboardLayout = () => {
  const [selectedTableId, setSelectedTableId] = useState<number | null>(null);
  const [ordersByTable, setOrdersByTable] = useState<
    Record<number, OrderItem[]>
  >({});
  const [discountsByTable, setDiscountsByTable] = useState<
    Record<number, OrderDiscount>
  >({});

  // ---------------------------- handlers
  const handleAddFood = (food: Food) => {
    if (selectedTableId === null) return;

    setOrdersByTable((previous) => {
      const currentOrder = previous[selectedTableId] ?? [];
      const existingItem = currentOrder.find((item) => item.foodId === food.id);

      const updatedOrder = existingItem
        ? currentOrder.map((item) =>
            item.foodId === food.id
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          )
        : [
            ...currentOrder,
            {
              foodId: food.id,
              name: food.name,
              unitPrice: food.price,
              quantity: 1,
              description: "",
            },
          ];

      return {
        ...previous,
        [selectedTableId]: updatedOrder,
      };
    });
  };
  const handleQuantityChange = (foodId: number, quantity: number) => {
    if (selectedTableId === null || quantity < 1) return;

    setOrdersByTable((previous) => ({
      ...previous,
      [selectedTableId]: (previous[selectedTableId] ?? []).map((item) =>
        item.foodId === foodId ? { ...item, quantity } : item,
      ),
    }));
  };
  const handleDescriptionChange = (foodId: number, description: string) => {
    if (selectedTableId === null) return;

    setOrdersByTable((previous) => ({
      ...previous,
      [selectedTableId]: (previous[selectedTableId] ?? []).map((item) =>
        item.foodId === foodId ? { ...item, description } : item,
      ),
    }));
  };
  const handleRemoveItem = (foodId: number) => {
    if (selectedTableId === null) return;

    setOrdersByTable((previous) => ({
      ...previous,
      [selectedTableId]: (previous[selectedTableId] ?? []).filter(
        (item) => item.foodId !== foodId,
      ),
    }));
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
    onSelectTable: setSelectedTableId,

    items:
      selectedTableId !== null ? (ordersByTable[selectedTableId] ?? []) : [],

    discount:
      selectedTableId !== null
        ? (discountsByTable[selectedTableId] ?? defaultDiscount)
        : defaultDiscount,

    onQuantityChange: handleQuantityChange,
    onDescriptionChange: handleDescriptionChange,
    onRemoveItem: handleRemoveItem,
    onDiscountChange: handleDiscountChange,
  };

  return (
    <Box
      className="app-layout"
      sx={{
        direction: "rtl",
        width: "100%",
        height: "100dvh",
        display: "grid",
        gridTemplateColumns: "480px minmax(0, 1fr)",
        overflow: "hidden",
        bgcolor: "grey.300",
      }}
    >
      <Sidebar onAddFood={handleAddFood} />

      <Box
        className="main-layout"
        sx={{
          minWidth: 0,
          minHeight: 0,
          overflow: "hidden",
        }}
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
  );
};

export default DashboardLayout;
