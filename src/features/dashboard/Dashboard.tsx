import { Box } from "@mui/material";
import { useOutletContext } from "react-router";
import type { DashboardOutletContext } from "../../types/dashboard";
import Orders from "./orders/Orders";
import Tables from "./tables/Tables";

const Dashboard = () => {
  const { onSelectTable, selectedTableId, ...orderProps } =
    useOutletContext<DashboardOutletContext>();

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
      <Box sx={{ flex: 1, minHeight: 0, display: "flex" }}>
        <Orders tableId={selectedTableId} {...orderProps} />
      </Box>

      <Box sx={{ flexShrink: 0 }}>
        <Tables
          selectedTableId={selectedTableId}
          onSelectTable={onSelectTable}
          tableNames={orderProps.tableNames}
        />
      </Box>
    </Box>
  );
};

export default Dashboard;
