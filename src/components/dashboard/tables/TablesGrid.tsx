import { Box, ButtonBase, Typography } from "@mui/material";
import type { Table } from "../../../types/tables";
import { calm, fa, focusRing, thinScroll, tokens } from "../../../ui/tokens";

interface Props {
  tables: Table[];
  tableNames: Record<number, string>;
  selectedTableId: number | null;
  onTableSelect: (tableId: number) => void;
}

const TablesGrid = ({
  tables,
  tableNames,
  selectedTableId,
  onTableSelect,
}: Props) => (
  <Box
    sx={{
      flex: 1,
      minWidth: 0,
      minHeight: 0,
      overflowY: "auto",
      p: 0.75,
      ...thinScroll("#B3C1BD"),
    }}
  >
    <Box
      sx={{
        display: "grid",
        // Columns follow the space available, not the screen width.
        gridTemplateColumns: "repeat(auto-fill, minmax(112px, 1fr))",
        gap: 0.75,
      }}
    >
      {tables.map((table) => {
        const isSelected = selectedTableId === table.id;
        const isOccupied = table.status === "occupied";
        const customName = tableNames[table.id];

        return (
          <ButtonBase
            key={table.id}
            onClick={() => onTableSelect(table.id)}
            aria-pressed={isSelected}
            aria-label={`میز ${table.number} ${customName ?? ""}، ${isOccupied ? "پر" : "خالی"}، ظرفیت ${table.capacity} نفر`}
            sx={{
              height: 56,
              px: 1.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderRadius: "10px",
              color: isSelected ? "common.white" : tokens.text,
              bgcolor: isSelected
                ? tokens.brand
                : isOccupied
                  ? tokens.busySoft
                  : tokens.surface,
              border: "1px solid",
              borderColor: isSelected
                ? tokens.brand
                : isOccupied
                  ? tokens.busySoft
                  : tokens.border,
              boxShadow: isSelected ? `0 0 0 2px ${tokens.accent}` : "none",
              "&:hover": {
                borderColor: isOccupied ? tokens.busy : tokens.brand,
              },
              ...focusRing,
              ...calm,
            }}
          >
            <Typography
              component="span"
              noWrap
              sx={{
                minWidth: 0,
                fontSize: customName ? 13 : 20,
                fontWeight: 900,
              }}
            >
              {customName ?? fa(table.number)}
            </Typography>

            <Box
              component="span"
              sx={{ flexShrink: 0, textAlign: "end", ps: 0.5 }}
            >
              {/* Only occupied tables are labelled, so they stand out. */}
              {isOccupied && (
                <Typography
                  component="span"
                  sx={{
                    display: "block",
                    fontSize: 12,
                    fontWeight: 800,
                    color: isSelected ? "common.white" : tokens.busy,
                  }}
                >
                  پر
                </Typography>
              )}
              <Typography
                component="span"
                sx={{
                  display: "block",
                  fontSize: 11.5,
                  color: isSelected
                    ? "rgba(255,255,255,0.85)"
                    : tokens.textMuted,
                }}
              >
                {customName
                  ? `میز ${fa(table.number)}`
                  : `${fa(table.capacity)} نفر`}
              </Typography>
            </Box>
          </ButtonBase>
        );
      })}
    </Box>
  </Box>
);

export default TablesGrid;
