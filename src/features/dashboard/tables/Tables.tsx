import { useState } from "react";
import { Box, Stack, Typography } from "@mui/material";
import TableFilters from "../../../components/dashboard/tables/TableFilters";
import TablesGrid from "../../../components/dashboard/tables/TablesGrid";
import type { Section, Table } from "../../../types/tables";
import { fa, tokens } from "../../../ui/tokens";

interface Props {
  selectedTableId: number | null;
  tableNames: Record<number, string>;
  onSelectTable: (tableId: number, defaultName: string) => void;
}

const sections: Section[] = [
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
): Table[] =>
  Array.from({ length: count }, (_, index) => ({
    id: (sectionIndex + 1) * 100 + index + 1,
    number: index + 1,
    capacity: index % 2 === 0 ? capacity : 2,
    status: occupiedNumbers.includes(index + 1) ? "occupied" : "available",
  }));

const tablesBySection: Record<string, Table[]> = {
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

const Tables = ({ selectedTableId, tableNames, onSelectTable }: Props) => {
  const [selectedSectionId, setSelectedSectionId] = useState(sections[0].id);

  const selectedTables = tablesBySection[selectedSectionId] ?? [];
  const availableCount = selectedTables.filter(
    (table) => table.status === "available",
  ).length;
  const occupiedCount = selectedTables.length - availableCount;

  const handleSelect = (tableId: number) => {
    const table = selectedTables.find((t) => t.id === tableId);
    if (!table) return;

    const section = sections.find((s) => s.id === selectedSectionId);
    // The backend name wins; the number is the fallback.
    const name = table.name ?? `میز ${fa(table.number)}`;
    onSelectTable(tableId, `${name} · ${section?.name ?? ""}`);
  };

  return (
    <Box
      sx={{
        height: 250,
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        bgcolor: tokens.surface,
        border: `1px solid ${tokens.border}`,
        borderRadius: "20px",
        boxShadow: "0 3px 14px rgba(20,48,45,0.045)",
        p: 1.5,
        gap: 1.25,
        overflow: "hidden",
      }}
    >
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
          tableNames={tableNames}
          selectedTableId={selectedTableId}
          onTableSelect={handleSelect}
        />
      </Stack>
    </Box>
  );
};

export default Tables;
