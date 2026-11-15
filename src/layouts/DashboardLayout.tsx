import { Outlet } from "react-router";
import Sidebar from "../shared/components/sidebar/Sidebar";
import Topbar from "../shared/components/Topbar";
import { Box } from "@mui/material";

const DashboardLayout = () => {
  return (
    <Box
      className="app-layout"
      sx={{
        bgcolor: "grey.100",
        width: "100%",
        height: "100dvh",
        display: "grid",
        gridTemplateColumns: "260px minmax(0, 1fr)",
        gridTemplateRows: "1fr",
        overflow: "hidden",
        direction: "rtl",
      }}
    >
      <Sidebar />

      <Box
        className="main-layout"
        sx={{
          display: "grid",
          gridTemplateRows: "70px minmax(0, 1fr)",
          minWidth: 0,
          minHeight: 0,
        }}
      >
        <Topbar />

        <Box
          component="main"
          className="page-content"
          sx={{
            overflowY: "auto",
            minHeight: 0,
            p: 3,
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default DashboardLayout;
