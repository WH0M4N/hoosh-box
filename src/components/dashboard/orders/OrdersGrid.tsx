import { Box, Stack, Typography } from "@mui/material";
import { thinScroll, tokens } from "../../../ui/tokens";
import OrderItemCard from "./OrderItemCard";
import type { OrderItem } from "../../../types/orders";
import TableBarOutlinedIcon from "@mui/icons-material/TableBarOutlined";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import type { Food } from "../../../shared/types/Category";

interface Props {
  tableId: number | null;
  items: OrderItem[];
  foodsById: Record<number, Food>;
  onCustomize: (itemId: string) => void;
  onQuantityChange: (itemId: string, quantity: number) => void;
  onDescriptionChange: (itemId: string, description: string) => void;
  onRemoveItem: (itemId: string) => void;
}
const gridColumns = "minmax(120px, 1fr) 110px 130px 130px 38px";

const OrdersGrid = ({
  tableId,
  items,
  foodsById,
  onCustomize,
  onDescriptionChange,
  onQuantityChange,
  onRemoveItem,
}: Props) => {
  const isEmpty = tableId === null || items.length === 0;

  return (
    <Box
      sx={{
        flex: 1,
        minHeight: 0,
        overflowY: "auto",
        bgcolor: tokens.surface,
        ...thinScroll("#AAB9B5"),
      }}
    >
      {isEmpty ? (
        <Stack
          sx={{
            height: "100%",
            minHeight: 160,
            alignItems: "center",
            justifyContent: "center",
            gap: 0.75,
            textAlign: "center",
            px: 2,
          }}
        >
          <Box
            sx={{
              width: 56,
              height: 56,
              display: "grid",
              placeItems: "center",
              borderRadius: "17px",
              bgcolor: tokens.brandSoft,
              color: tokens.brand,
              mb: 0.5,
            }}
          >
            {tableId === null ? (
              <TableBarOutlinedIcon sx={{ fontSize: 27 }} />
            ) : (
              <ReceiptLongIcon sx={{ fontSize: 27 }} />
            )}
          </Box>

          <Typography
            sx={{
              fontWeight: 800,
              fontSize: 14,
              color: tokens.text,
            }}
          >
            {tableId === null ? "یک میز انتخاب کنید" : "سفارش خالی است"}
          </Typography>

          <Typography
            sx={{
              fontSize: 12,
              color: tokens.textMuted,
            }}
          >
            {tableId === null
              ? "از بخش میزها، میز مورد نظر را انتخاب کنید."
              : "از منوی سمت راست، محصول اضافه کنید."}
          </Typography>
        </Stack>
      ) : (
        <Box sx={{ minWidth: 0 }}>
          {/* Column headings */}
          <Box
            sx={{
              position: "sticky",
              top: 0,
              zIndex: 2,
              display: "grid",
              gridTemplateColumns: gridColumns,
              alignItems: "center",
              gap: 1,
              px: 1.5,
              py: 1.5,
              bgcolor: tokens.surface,
              borderBottom: `1px solid ${tokens.border}`,
            }}
          >
            <Typography
              sx={{ fontSize: 11.5, fontWeight: 800, color: tokens.textMuted }}
            >
              محصول
            </Typography>

            <Typography
              sx={{
                fontSize: 11.5,
                fontWeight: 800,
                color: tokens.textMuted,
                textAlign: "center",
              }}
            >
              تعداد
            </Typography>

            <Typography
              sx={{
                fontSize: 11.5,
                fontWeight: 800,
                color: tokens.textMuted,
                textAlign: "center",
              }}
            >
              قیمت واحد
            </Typography>

            <Typography
              sx={{
                fontSize: 11.5,
                fontWeight: 800,
                color: tokens.textMuted,
                textAlign: "center",
              }}
            >
              مبلغ کل
            </Typography>

            <Box />
          </Box>

          {items.map((item) => (
            <OrderItemCard
              key={item.id}
              item={item}
              food={foodsById[item.foodId]}
              onCustomize={onCustomize}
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
