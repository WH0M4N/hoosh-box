import { Outlet } from "react-router";
import { Box } from "@mui/material";

const AppLayout = () => {
  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100dvh",
        bgcolor: "#F5F5F0",
        direction: "rtl",
      }}
    >
      <Outlet />
    </Box>
  );
};

export default AppLayout;
