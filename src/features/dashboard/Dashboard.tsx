import { useState } from "react";
import { Box } from "@mui/material";
import Tables from "./tables/Tables";

const Dashboard = () => {
  const [selectedTableId, setSelectedTableId] = useState<number | null>(null);

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box sx={{ mt: "auto" }}>
        <Tables
          selectedTableId={selectedTableId}
          onSelectTable={setSelectedTableId}
        />
      </Box>
    </Box>
  );
};

export default Dashboard;
