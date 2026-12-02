import { Box, Divider, Stack, Typography } from "@mui/material";
import { useState } from "react";
import TableFilters from "./TableFilters";
import TablesGrid from "./TablesGrid";
import type { CafeSection, CafeTable } from "../../../types/tables";

interface TableSectionProps {
  selectedTableId: number | null;
  onSelectTable: (tableId: number) => void;
}

const sections: CafeSection[] = [
  { id: "floor-1", name: "Floor 1", tableCount: 12 },
  { id: "floor-2", name: "Floor 2", tableCount: 8 },
  { id: "floor-3", name: "Floor 3", tableCount: 6 },
  { id: "gaming", name: "Gaming", tableCount: 14 },
  { id: "vip", name: "VIP", tableCount: 5 },
];

const occupiedNumbers = [2, 5, 8, 12, 17, 21];

const tablesBySection: Record<string, CafeTable[]> = {
  "floor-1": Array.from({ length: 12 }, (_, index) => ({
    id: 101 + index,
    number: index + 1,
    capacity: index % 3 === 0 ? 4 : 2,
    status: occupiedNumbers.includes(index + 1) ? "occupied" : "available",
  })),

  "floor-2": Array.from({ length: 8 }, (_, index) => ({
    id: 201 + index,
    number: index + 1,
    capacity: index % 2 === 0 ? 4 : 2,
    status: occupiedNumbers.includes(index + 1) ? "occupied" : "available",
  })),

  "floor-3": Array.from({ length: 6 }, (_, index) => ({
    id: 301 + index,
    number: index + 1,
    capacity: 4,
    status: occupiedNumbers.includes(index + 1) ? "occupied" : "available",
  })),

  gaming: Array.from({ length: 14 }, (_, index) => ({
    id: 401 + index,
    number: index + 1,
    capacity: index % 2 === 0 ? 6 : 4,
    status: occupiedNumbers.includes(index + 1) ? "occupied" : "available",
  })),

  vip: Array.from({ length: 5 }, (_, index) => ({
    id: 501 + index,
    number: index + 1,
    capacity: 6,
    status: occupiedNumbers.includes(index + 1) ? "occupied" : "available",
  })),
};

const TableSection = ({
  selectedTableId,
  onSelectTable,
}: TableSectionProps) => {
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
      {/* Header */}
      <Stack
        direction="row"
        sx={{
          alignItems: "center",
          justifyContent: "space-between",
          mb: 2,
        }}
      >
        <Box>
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 800,
            }}
          >
            Tables
          </Typography>

          <Typography variant="caption" color="text.secondary">
            Manage your cafe tables
          </Typography>
        </Box>

        <Typography
          variant="caption"
          sx={{
            letterSpacing: 1,
            color: "text.secondary",
            fontWeight: 700,
          }}
        >
          FLOOR / TABLES
        </Typography>
      </Stack>

      {/* Section filters */}
      <TableFilters
        sections={sections}
        selectedSectionId={selectedSectionId}
        onSectionChange={setSelectedSectionId}
      />

      <Divider sx={{ mb: 1.5 }} />

      {/* Scrollable tables */}
      <TablesGrid
        tables={selectedTables}
        selectedTableId={selectedTableId}
        onTableSelect={onSelectTable}
      />

      {/* Footer */}
      <Divider sx={{ mt: 1.5, mb: 1.25 }} />

      <Stack
        direction="row"
        sx={{
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Stack direction="row" spacing={2}>
          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
            <Box
              sx={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                bgcolor: "success.main",
              }}
            />

            <Typography variant="caption" color="text.secondary">
              Available: {availableCount}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
            <Box
              sx={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                bgcolor: "warning.main",
              }}
            />

            <Typography variant="caption" color="text.secondary">
              Occupied: {occupiedCount}
            </Typography>
          </Stack>
        </Stack>

        <Typography variant="caption" color="text.secondary">
          Total: {selectedTables.length}
        </Typography>
      </Stack>
    </Box>
  );
};

export default TableSection;
