import { useState } from "react";
import { Box, ButtonBase, Stack, Typography } from "@mui/material";

import TableRestaurantOutlinedIcon from "@mui/icons-material/TableRestaurantOutlined";

interface CafeTable {
  id: number;
  number: number;
  capacity: number;
  status: "available" | "occupied";
}

interface CafeSection {
  id: string;
  name: string;
  tableCount: number;
}

const sections: CafeSection[] = [
  { id: "floor-1", name: "طبقه اول", tableCount: 12 },
  { id: "floor-2", name: "طبقه دوم", tableCount: 8 },
  { id: "floor-3", name: "طبقه سوم", tableCount: 6 },
  { id: "gaming", name: "بخش گیمینگ", tableCount: 14 },
  { id: "vip", name: "فضای VIP", tableCount: 5 },
];

const tablesBySection = sections.map((section, sectionIndex) => ({
  ...section,
  tables: Array.from(
    { length: section.tableCount },
    (_, index): CafeTable => ({
      id: (sectionIndex + 1) * 100 + index + 1,
      number: index + 1,
      capacity: index % 3 === 0 ? 2 : 4,
      status: [2, 5, 8, 12].includes(index + 1) ? "occupied" : "available",
    }),
  ),
}));

interface Props {
  selectedTableId: number | null;
  onSelectTable: (tableId: number) => void;
}

const TableSection = ({ selectedTableId, onSelectTable }: Props) => {
  const [selectedSectionId, setSelectedSectionId] = useState(sections[0].id);

  const currentSection = tablesBySection.find(
    (section) => section.id === selectedSectionId,
  )!;

  const { tables } = currentSection;

  const occupiedCount = tables.filter(
    (table) => table.status === "occupied",
  ).length;

  const availableCount = tables.length - occupiedCount;

  return (
    <Box
      sx={{
        width: "100%",
        height: 340,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.paper",
        border: "1px solid",
        borderColor: "grey.200",
        borderRadius: 3,
        overflow: "hidden",
        direction: "rtl",
      }}
    >
      {/* Header */}
      <Stack
        direction="row"
        sx={{
          alignItems: "center",
          justifyContent: "space-between",
          px: 2,
          py: 1.5,
          borderBottom: "1px solid",
          borderColor: "divider",
          flexShrink: 0,
        }}
      >
        <Stack
          direction="row"
          sx={{
            alignItems: "center",
            spacing: 1,
          }}
        >
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              bgcolor: "primary.light",
              boxShadow: (theme) =>
                `0 0 0 3px ${theme.palette.primary.light}20`,
              alignItems: "center",
            }}
          />

          <Typography
            sx={{
              color: "primary.dark",
              fontSize: 14,
              fontWeight: 700,
              mx: 1,
            }}
          >
            میزها
          </Typography>
        </Stack>
      </Stack>

      {/* Section Filter */}
      <Box
        sx={{
          px: 1.5,
          py: 1.25,
          bgcolor: "grey.50",
          borderBottom: "1px solid",
          borderColor: "divider",
          flexShrink: 0,
          overflowX: "auto",
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": {
            display: "none",
          },
        }}
      >
        <Stack direction="row" sx={{ gap: 1, width: "max-content" }}>
          {tablesBySection.map((section) => {
            const isActive = selectedSectionId === section.id;

            return (
              <ButtonBase
                key={section.id}
                onClick={() => setSelectedSectionId(section.id)}
                aria-pressed={isActive}
                sx={{
                  px: 1.5,
                  py: 0.8,
                  borderRadius: 2,
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 1,
                  border: "1px solid",
                  borderColor: isActive ? "primary.main" : "grey.200",
                  bgcolor: isActive ? "primary.main" : "background.paper",
                  color: isActive ? "primary.contrastText" : "text.secondary",
                  transition: "all 150ms ease",
                  whiteSpace: "nowrap",

                  "&:hover": {
                    bgcolor: isActive ? "primary.dark" : "grey.100",
                  },
                }}
              >
                <Typography
                  sx={{
                    fontSize: 12,
                    fontWeight: isActive ? 700 : 600,
                  }}
                >
                  {section.name}
                </Typography>

                <Box
                  sx={{
                    minWidth: 20,
                    height: 20,
                    px: 0.5,
                    borderRadius: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    bgcolor: isActive ? "rgba(255,255,255,0.18)" : "grey.100",
                    color: isActive ? "white" : "text.secondary",
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {section.tables.length}
                  </Typography>
                </Box>
              </ButtonBase>
            );
          })}
        </Stack>
      </Box>

      {/* Scrollable Tables */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          overflowX: "hidden",
          p: 1.5,

          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(115px, 1fr))",
          gridAutoRows: "minmax(90px, auto)",
          alignContent: "start",
          gap: 1.25,

          scrollbarWidth: "thin",
          scrollbarColor: "grey.300 transparent",

          "&::-webkit-scrollbar": {
            width: 7,
          },

          "&::-webkit-scrollbar-thumb": {
            bgcolor: "grey.300",
            borderRadius: 10,
          },

          "&::-webkit-scrollbar-thumb:hover": {
            bgcolor: "grey.400",
          },

          "&::-webkit-scrollbar-track": {
            bgcolor: "transparent",
          },
        }}
      >
        {tables.map((table) => {
          const isSelected = selectedTableId === table.id;
          const isOccupied = table.status === "occupied";

          const statusColor = isOccupied ? "warning.main" : "success.main";

          const statusBackground = isOccupied
            ? "warning.light"
            : "success.light";

          const statusText = isOccupied ? "warning.dark" : "success.dark";

          return (
            <ButtonBase
              key={table.id}
              onClick={() => onSelectTable(table.id)}
              aria-pressed={isSelected}
              sx={{
                width: "100%",
                minHeight: 90,
                p: 1.25,
                borderRadius: 2,

                display: "flex",
                flexDirection: "column",
                alignItems: "stretch",
                justifyContent: "space-between",
                textAlign: "right",

                bgcolor: statusBackground,

                border: "2px solid",
                borderColor: isSelected ? "primary.main" : statusColor,

                boxShadow: isSelected
                  ? (theme) => `0 0 0 2px ${theme.palette.primary.main}30`
                  : "0 1px 3px rgba(20,50,40,0.06)",

                transition: "all 150ms ease",

                "&:hover": {
                  filter: "brightness(0.96)",
                  borderColor: isSelected ? "primary.dark" : statusColor,
                },

                "&:focus-visible": {
                  outline: "2px solid",
                  outlineColor: "primary.main",
                  outlineOffset: 2,
                },
              }}
            >
              {/* Top Row */}
              <Stack
                direction="row"
                sx={{
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                }}
              >
                <Typography
                  sx={{
                    fontSize: 14,
                    fontWeight: 800,
                    color: "text.primary",
                  }}
                >
                  میز {table.number}
                </Typography>

                <TableRestaurantOutlinedIcon
                  sx={{
                    fontSize: 20,
                    color: statusColor,
                  }}
                />
              </Stack>

              {/* Status */}
              <Stack
                direction="row"
                sx={{
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                }}
              >
                <Stack
                  direction="row"
                  sx={{
                    alignItems: "center",
                    gap: 0.6,
                  }}
                >
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      bgcolor: statusColor,
                    }}
                  />

                  <Typography
                    sx={{
                      fontSize: 11,
                      fontWeight: 800,
                      color: statusText,
                    }}
                  >
                    {isOccupied ? "دارای سفارش" : "آزاد"}
                  </Typography>
                </Stack>

                <Typography
                  sx={{
                    fontSize: 10,
                    fontWeight: 600,
                    color: "text.secondary",
                  }}
                >
                  {table.capacity} نفر
                </Typography>
              </Stack>

              {/* Selected State */}
              {isSelected && (
                <Typography
                  sx={{
                    fontSize: 10,
                    fontWeight: 800,
                    color: "primary.dark",
                  }}
                >
                  انتخاب شده
                </Typography>
              )}
            </ButtonBase>
          );
        })}
      </Box>

      {/* Footer */}
      <Stack
        direction="row"
        sx={{
          alignItems: "center",
          justifyContent: "space-between",
          px: 2,
          py: 1.25,
          bgcolor: "grey.50",
          borderTop: "1px solid",
          borderColor: "divider",
          flexShrink: 0,
        }}
      >
        <Stack direction="row" sx={{ gap: 1.5 }}>
          {/* Available */}
          <Stack direction="row" sx={{ alignItems: "center", gap: 0.6 }}>
            <Box
              sx={{
                width: 9,
                height: 9,
                borderRadius: "3px",
                bgcolor: "success.main",
              }}
            />

            <Typography
              sx={{
                fontSize: 11,
                color: "success.dark",
                fontWeight: 700,
              }}
            >
              آزاد {availableCount}
            </Typography>
          </Stack>

          {/* Occupied */}
          <Stack direction="row" sx={{ alignItems: "center", gap: 0.6 }}>
            <Box
              sx={{
                width: 9,
                height: 9,
                borderRadius: "3px",
                bgcolor: "warning.main",
              }}
            />

            <Typography
              sx={{
                fontSize: 11,
                color: "warning.dark",
                fontWeight: 700,
              }}
            >
              دارای سفارش {occupiedCount}
            </Typography>
          </Stack>
        </Stack>

        <Typography
          sx={{
            fontSize: 10,
            color: "text.secondary",
            fontWeight: 500,
          }}
        >
          {currentSection.name}
        </Typography>
      </Stack>
    </Box>
  );
};

export default TableSection;
