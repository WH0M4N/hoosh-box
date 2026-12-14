import { Box, Stack, Typography } from "@mui/material";
import { thinScroll, tokens } from "../../../ui/tokens";
import OrderItemCard from "./OrderItemCard";
import type { OrderItem } from "../../../types/orders";
import TableBarOutlinedIcon from "@mui/icons-material/TableBarOutlined";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";

interface Props {
  tableId: number | null;
  items: OrderItem[];
  onQuantityChange: (foodId: number, quantity: number) => void;
  onDescriptionChange: (foodId: number, description: string) => void;
  onRemoveItem: (foodId: number) => void;
}

const OrdersGrid = ({
  tableId,
  items,
  onDescriptionChange,
  onQuantityChange,
  onRemoveItem,
}: Props) => {
  return (
    <Box
      sx={{
        flex: 1,
        minHeight: 0,
        overflowY: "auto",
        p: 1.5,
        bgcolor: "#F3F7F6",
        ...thinScroll("#AAB9B5"),
      }}
    >
      {tableId === null || items.length === 0 ? (
        <Stack
          sx={{
            height: "100%",
            minHeight: 120,
            alignItems: "center",
            justifyContent: "center",
            gap: 0.75,
            textAlign: "center",
          }}
        >
          <Box
            sx={{
              width: 56,
              height: 56,
              display: "grid",
              placeItems: "center",
              borderRadius: "18px",
              bgcolor: tokens.brandSoft,
              color: tokens.brand,
              mb: 0.5,
            }}
          >
            {tableId === null ? (
              <TableBarOutlinedIcon sx={{ fontSize: 28 }} />
            ) : (
              <ReceiptLongIcon sx={{ fontSize: 28 }} />
            )}
          </Box>

          <Typography sx={{ fontWeight: 800, color: tokens.text }}>
            {tableId === null ? "یک میز انتخاب کنید" : "سفارش خالی است"}
          </Typography>

          <Typography sx={{ fontSize: 13, color: tokens.textMuted }}>
            {tableId === null
              ? "از بخش میزها در پایین، میز مورد نظر را بزنید."
              : "از منوی سمت راست، محصول اضافه کنید."}
          </Typography>
        </Stack>
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fill, minmax(min(100%, 240px), 1fr))",
            gap: 1.25,
            alignContent: "start",
          }}
        >
          {items.map((item) => (
            <OrderItemCard
              key={item.foodId}
              item={item}
              onQuantityChange={onQuantityChange}
              onDescriptionChange={onDescriptionChange}
              onRemoveItem={onRemoveItem}
            />
          ))}
        </Box>
      )}
    </Box>
  );
};

export default OrdersGrid;
