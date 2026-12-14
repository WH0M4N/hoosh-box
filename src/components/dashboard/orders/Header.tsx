import { Box, Typography, Stack } from "@mui/material";
import { fa, tokens } from "../../../ui/tokens";
import type { OrderItem } from "../../../types/orders";

interface Props {
  tableId: number | null;
  items: OrderItem[];
}

const Header = ({ tableId }: Props) => {
  return (
    <Box
      sx={{
        width: 80,
        flexShrink: 0,
        minHeight: 0,
        p: 1.75,
        display: "flex",
        flexDirection: "column",
        gap: 1.75,
        bgcolor: tokens.surface,
        border: `1px solid ${tokens.border}`,
        borderRadius: "26px",
        boxShadow: "0 6px 20px rgba(20,48,45,0.06)",
      }}
    >
      <Stack
        direction="row"
        sx={{
          alignItems: "center",
          gap: 1.25,
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Typography
            sx={{
              fontSize: 14,
              fontWeight: 900,
              color: tokens.text,
              textAlign: "center",
            }}
          >
            {tableId !== null ? `میز ${fa(tableId)}` : ""}
          </Typography>
        </Box>
      </Stack>
    </Box>
  );
};

export default Header;
