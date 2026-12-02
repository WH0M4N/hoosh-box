import { useState } from "react";
import { Box } from "@mui/material";
import TablesSection from "../../../components/dashboard/TablesSection";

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
      {/* Dashboard content will go here later */}

      <Box sx={{ mt: "auto" }}>
        <TablesSection
          selectedTableId={selectedTableId}
          onSelectTable={setSelectedTableId}
        />
      </Box>
    </Box>
  );
};

export default Dashboard;
