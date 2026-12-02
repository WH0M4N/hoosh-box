import { useState } from "react";
import { Box, Divider, Stack, Typography } from "@mui/material";
import TableFilters from "../../../components/dashboard/tables/TableFilters";
import TablesGrid from "../../../components/dashboard/tables/TablesGrid";
import type { CafeSection, CafeTable } from "../../../types/tables";

interface Props {
  selectedTableId: number | null;
  onSelectTable: (tableId: number) => void;
}

const sections: CafeSection[] = [
  { id: "floor-1", name: "طبقه 1", tableCount: 12 },
  { id: "floor-2", name: "طبقه 2", tableCount: 8 },
  { id: "floor-3", name: "طبقه 3", tableCount: 6 },
  { id: "gaming", name: "گیم نت", tableCount: 14 },
  { id: "vip", name: "VIP", tableCount: 5 },
];

const occupiedNumbers = [2, 5, 8, 12, 17, 21];

const createTables = (
  sectionIndex: number,
  count: number,
  capacity: number,
): CafeTable[] =>
  Array.from({ length: count }, (_, index) => ({
    id: (sectionIndex + 1) * 100 + index + 1,
    number: index + 1,
    capacity: index % 2 === 0 ? capacity : 2,
    status: occupiedNumbers.includes(index + 1) ? "occupied" : "available",
  }));

const tablesBySection: Record<string, CafeTable[]> = {
  "floor-1": createTables(1, 12, 4),
  "floor-2": createTables(2, 8, 4),
  "floor-3": createTables(3, 6, 4),
  gaming: createTables(4, 14, 6),
  vip: createTables(5, 5, 6),
};

const Tables = ({ selectedTableId, onSelectTable }: Props) => {
  const [selectedSectionId, setSelectedSectionId] = useState(sections[0].id);

  const selectedTables = tablesBySection[selectedSectionId] ?? [];
  const availableCount = selectedTables.filter(
    (table) => table.status === "available",
  ).length;
  const occupiedCount = selectedTables.length - availableCount;

  return (
    <Box
      sx={{
        height: 380,
        minHeight: 320,
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.paper",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2.5,
        p: 2,
        overflow: "hidden",
      }}
    >
      {/* Main content */}
      <Stack
        direction={{ xs: "column", md: "row" }}
        sx={{
          flex: 1,
          minHeight: 0,
          gap: 1.5,
          overflow: "hidden",
        }}
      >
        <TableFilters
          sections={sections}
          selectedSectionId={selectedSectionId}
          onSectionChange={setSelectedSectionId}
        />

        <TablesGrid
          tables={selectedTables}
          selectedTableId={selectedTableId}
          onTableSelect={onSelectTable}
        />
      </Stack>

      {/* Footer */}
      <Divider sx={{ flexShrink: 0, mt: 1.5, mb: 1.25 }} />

      <Stack
        direction="row"
        sx={{
          flexShrink: 0,
          alignItems: "center",
          justifyContent: "space-between",
          minHeight: 24,
        }}
      >
        <Stack direction="row" sx={{ alignItems: "center", gap: 3 }}>
          <Stack
            direction="row"
            sx={{ alignItems: "center", justifyContent: "center", gap: 0.75 }}
          >
            <Box
              sx={{
                width: 9,
                height: 9,
                flexShrink: 0,
                borderRadius: "50%",
                bgcolor: "success.main",
              }}
            />

            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              خالی: {availableCount}
            </Typography>
          </Stack>

          <Stack
            direction="row"
            sx={{ alignItems: "center", justifyContent: "center", gap: 0.75 }}
          >
            <Box
              sx={{
                width: 9,
                height: 9,
                flexShrink: 0,
                borderRadius: "50%",
                bgcolor: "warning.main",
              }}
            />

            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              پر: {occupiedCount}
            </Typography>
          </Stack>
        </Stack>
      </Stack>
    </Box>
  );
};

export default Tables;
