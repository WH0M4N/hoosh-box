import { Box } from "@mui/material";
import { useOutletContext } from "react-router";
import Tables from "./tables/Tables";
import Orders from "./orders/Orders";
import type { DashboardOutletContext } from "../../types/dashboard";

const Dashboard = () => {
  const {
    selectedTableId,
    onSelectTable,
    items,
    discount,
    onQuantityChange,
    onDescriptionChange,
    onRemoveItem,
    onDiscountChange,
    onOpenPayment,
    onOpenSplit,
  } = useOutletContext<DashboardOutletContext>();

  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          display: "flex",
        }}
      >
        <Orders
          tableId={selectedTableId}
          items={items}
          discount={discount}
          onQuantityChange={onQuantityChange}
          onDescriptionChange={onDescriptionChange}
          onRemoveItem={onRemoveItem}
          onDiscountChange={onDiscountChange}
          onOpenPayment={onOpenPayment}
          onOpenSplit={onOpenSplit}
        />
      </Box>

      <Box sx={{ flexShrink: 0 }}>
        <Tables
          selectedTableId={selectedTableId}
          onSelectTable={onSelectTable}
        />
      </Box>
    </Box>
  );
};

export default Dashboard;
