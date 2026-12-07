import { useState } from "react";
import { Box, Stack, Typography } from "@mui/material";
import TableFilters from "../../../components/dashboard/tables/TableFilters";
import TablesGrid from "../../../components/dashboard/tables/TablesGrid";
import type { CafeSection, CafeTable } from "../../../types/tables";
import { fa, tokens } from "../../../ui/tokens";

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

const Legend = ({ color, label }: { color: string; label: string }) => (
  <Stack direction="row" sx={{ alignItems: "center", gap: 0.75 }}>
    <Box sx={{ width: 9, height: 9, borderRadius: "50%", bgcolor: color }} />
    <Typography
      sx={{ fontSize: 12.5, fontWeight: 600, color: tokens.textMuted }}
    >
      {label}
    </Typography>
  </Stack>
);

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
        bgcolor: tokens.surface,
        border: `1px solid ${tokens.border}`,
        borderRadius: "20px",
        boxShadow: "0 6px 20px rgba(20,48,45,0.08)",
        p: 2,
        gap: 1.5,
        overflow: "hidden",
      }}
    >
      {/* Header: title on one side, live status on the other */}
      <Stack
        direction="row"
        sx={{
          flexShrink: 0,
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography sx={{ fontSize: 16, fontWeight: 900, color: tokens.text }}>
          میزها
        </Typography>

        <Stack direction="row" sx={{ gap: 2 }}>
          <Legend color={tokens.free} label={`خالی ${fa(availableCount)}`} />
          <Legend color={tokens.busy} label={`پر ${fa(occupiedCount)}`} />
        </Stack>
      </Stack>

      <Stack
        direction={{ xs: "column", md: "row" }}
        sx={{ flex: 1, minHeight: 0, gap: 1.5, overflow: "hidden" }}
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
    </Box>
  );
};

export default Tables;
