import { Box, ButtonBase, Stack, Typography } from "@mui/material";
import type { CafeTable } from "../../../types/tables";
import { calm, fa, focusRing, thinScroll, tokens } from "../../../ui/tokens";

interface Props {
  tables: CafeTable[];
  selectedTableId: number | null;
  onTableSelect: (tableId: number) => void;
}

const TablesGrid = ({ tables, selectedTableId, onTableSelect }: Props) => {
  return (
    <Box
      sx={{
        flex: 1,
        minWidth: 0,
        minHeight: 0,
        overflowY: "auto",
        overflowX: "hidden",
        p: 1,
        borderRadius: "16px",
        bgcolor: "#F3F7F6",
        ...thinScroll("#B3C1BD"),
      }}
    >
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(2, minmax(0, 1fr))",
            sm: "repeat(3, minmax(0, 1fr))",
            md: "repeat(4, minmax(0, 1fr))",
            lg: "repeat(5, minmax(0, 1fr))",
            xl: "repeat(6, minmax(0, 1fr))",
          },
          gap: 0.85,
        }}
      >
        {tables.map((table) => {
          const isSelected = selectedTableId === table.id;
          const isOccupied = table.status === "occupied";

          const statusMain = isOccupied ? tokens.busy : tokens.free;
          const statusSoft = isOccupied ? tokens.busySoft : tokens.freeSoft;
          const fg = isSelected ? "#FFFFFF" : tokens.text;

          return (
            <ButtonBase
              key={table.id}
              onClick={() => onTableSelect(table.id)}
              aria-pressed={isSelected}
              aria-label={`میز ${table.number}، ${isOccupied ? "پر" : "خالی"}، ظرفیت ${table.capacity} نفر`}
              sx={{
                width: "100%",
                minHeight: 82,
                p: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "stretch",
                justifyContent: "space-between",
                textAlign: "start",
                borderRadius: "13px",
                color: fg,
                bgcolor: isSelected ? tokens.brand : statusSoft,
                border: "1.5px solid",
                borderColor: isSelected ? tokens.brand : "transparent",
                boxShadow: isSelected
                  ? `0 0 0 2px ${tokens.accent}, 0 4px 12px rgba(23,79,74,0.2)`
                  : "none",
                transition:
                  "background-color 180ms ease, box-shadow 180ms ease, transform 120ms ease",
                "&:hover": {
                  borderColor: isSelected ? tokens.brand : statusMain,
                },
                "&:active": { transform: "scale(0.97)" },
                ...focusRing,
                ...calm,
              }}
            >
              {/* Number + status */}
              <Stack
                direction="row"
                sx={{
                  width: "100%",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 0.5,
                }}
              >
                <Typography
                  sx={{ fontSize: 21, fontWeight: 900, lineHeight: 1.1 }}
                >
                  {fa(table.number)}
                </Typography>

                <Stack
                  direction="row"
                  sx={{
                    alignItems: "center",
                    gap: 0.5,
                    px: 0.75,
                    py: 0.15,
                    borderRadius: "999px",
                    bgcolor: isSelected
                      ? "rgba(255,255,255,0.16)"
                      : "rgba(255,255,255,0.75)",
                  }}
                >
                  <Box
                    sx={{
                      width: 6,
                      height: 6,
                      flexShrink: 0,
                      borderRadius: "50%",
                      bgcolor: isSelected
                        ? isOccupied
                          ? "#FFB4A3"
                          : "#7DE3BA"
                        : statusMain,
                    }}
                  />

                  <Typography
                    sx={{ fontSize: 10.5, fontWeight: 800, color: fg }}
                  >
                    {isOccupied ? "پر" : "خالی"}
                  </Typography>
                </Stack>
              </Stack>

              {/* Capacity */}
              <Typography
                sx={{
                  fontSize: 11.5,
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  color: isSelected
                    ? "rgba(255,255,255,0.85)"
                    : tokens.textMuted,
                }}
              >
                {fa(table.capacity)} نفر
              </Typography>
            </ButtonBase>
          );
        })}
      </Box>
    </Box>
  );
};

export default TablesGrid;
