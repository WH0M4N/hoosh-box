import { Box, ButtonBase, Stack, Typography } from "@mui/material";
import type { CafeTable } from "../../../types/tables";

interface Props {
  tables: CafeTable[];
  selectedTableId: number | null;
  onTableSelect: (tableId: number) => void;
}

const TablesGrid = ({
  tables,
  selectedTableId,
  onTableSelect,
}: Props) => {
  return (
    <Box
      sx={{
        flex: 1,
        minWidth: 0,
        minHeight: 0,
        overflowY: "auto",
        overflowX: "hidden",
        p: 1,
        scrollbarWidth: "thin",
        bgcolor: "grey.50",
        borderRadius: "16px",
        scrollbarColor: "#AAB5B0 transparent",
        "&::-webkit-scrollbar": {
          width: 5,
        },
        "&::-webkit-scrollbar-thumb": {
          bgcolor: "grey.400",
          borderRadius: 10,
        },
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
          gap: 1,
          pb: 0.5,
        }}
      >
        {tables.map((table) => {
          const isSelected = selectedTableId === table.id;
          const isOccupied = table.status === "occupied";
          const statusColor = isOccupied ? "warning" : "success";

          return (
            <ButtonBase
              key={table.id}
              onClick={() => onTableSelect(table.id)}
              sx={{
                width: "100%",
                minHeight: 76,
                p: 1.25,
                display: "flex",
                flexDirection: "column",
                alignItems: "stretch",
                justifyContent: "space-between",
                borderRadius: 2,
                border: "1.5px solid",
                borderColor: isSelected
                  ? "primary.main"
                  : `${statusColor}.main`,
                bgcolor: isSelected ? "primary.light" : `${statusColor}.light`,
                color: isSelected ? "grey.100" : "text.primary",
                transition: "all 150ms ease",
                boxShadow: isSelected
                  ? "0 0 0 2px rgba(23,79,74,0.12)"
                  : "none",
                "&:hover": {
                  borderColor: "primary.main",
                  transform: "translateY(-1px)",
                  boxShadow: 1,
                },
              }}
            >
              <Stack
                direction="row"
                sx={{
                  width: "100%",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    color: isSelected ? "grey.100" : "text.primary",
                  }}
                >
                  میز
                </Typography>

                <Box
                  sx={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    bgcolor: isSelected
                      ? `${statusColor}.light`
                      : `${statusColor}.dark`,
                  }}
                />
              </Stack>

              <Typography
                variant="h5"
                sx={{
                  fontWeight: 800,
                  alignSelf: "flex-start",
                  lineHeight: 1.2,
                }}
              >
                {String(table.number).padStart(2, "0")}
              </Typography>

              <Stack
                direction="row"
                sx={{
                  width: "100%",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    color: isSelected ? "grey.100" : "text.primary",
                  }}
                >
                  {isOccupied ? "پر" : "خالی"}
                </Typography>

                <Typography
                  variant="caption"
                  sx={{
                    color: isSelected ? "grey.100" : "text.primary",
                  }}
                >
                  {table.capacity} ظرفیت
                </Typography>
              </Stack>
            </ButtonBase>
          );
        })}
      </Box>
    </Box>
  );
};

export default TablesGrid;
