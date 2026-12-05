import { useState } from "react";
import {
  Box,
  Divider,
  IconButton,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import PercentIcon from "@mui/icons-material/Percent";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import type { OrderDiscount, OrderItem } from "../../../types/orders";

interface OrdersProps {
  tableId: number | null;
  items: OrderItem[];
  discount: OrderDiscount;
  onQuantityChange: (foodId: number, quantity: number) => void;
  onDescriptionChange: (foodId: number, description: string) => void;
  onRemoveItem: (foodId: number) => void;
  onDiscountChange: (discount: OrderDiscount) => void;
}

const formatPrice = (price: number) =>
  `${new Intl.NumberFormat("fa-IR").format(Math.round(price))} تومان`;

interface OrderItemCardProps {
  item: OrderItem;
  onQuantityChange: (foodId: number, quantity: number) => void;
  onDescriptionChange: (foodId: number, description: string) => void;
  onRemoveItem: (foodId: number) => void;
}

const OrderItemCard = ({
  item,
  onQuantityChange,
  onDescriptionChange,
  onRemoveItem,
}: OrderItemCardProps) => {
  const [showDescription, setShowDescription] = useState(
    Boolean(item.description),
  );

  return (
    <Box
      sx={{
        minWidth: 0,
        p: 1,
        borderRadius: 2,
        border: "1px solid",
        borderColor: "rgba(23,79,74,0.2)",
        borderRight: "3px solid",
        borderRightColor: "primary.main",
        bgcolor: "rgba(23,79,74,0.045)",
        transition: "background-color 150ms ease, border-color 150ms ease",
        "&:hover": {
          bgcolor: "rgba(23,79,74,0.085)",
          borderColor: "primary.light",
        },
      }}
    >
      {/* First row: name and actions */}
      <Stack
        direction="row"
        sx={{
          alignItems: "center",
          justifyContent: "space-between",
          gap: 0.5,
          minWidth: 0,
        }}
      >
        <Typography
          variant="body2"
          sx={{
            minWidth: 0,
            flex: 1,
            fontWeight: 800,
            color: "primary.dark",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {item.name}
        </Typography>

        <Stack direction="row" sx={{ alignItems: "center", gap: 0.25 }}>
          <Tooltip title="توضیحات">
            <IconButton
              size="small"
              onClick={() => setShowDescription((previous) => !previous)}
              sx={{
                width: 27,
                height: 27,
                color: showDescription ? "primary.main" : "text.secondary",
                bgcolor: showDescription ? "primary.light" : "transparent",
                borderRadius: 1.5,
              }}
            >
              <EditNoteOutlinedIcon sx={{ fontSize: 19 }} />
            </IconButton>
          </Tooltip>

          <Tooltip title="حذف محصول">
            <IconButton
              size="small"
              onClick={() => onRemoveItem(item.foodId)}
              sx={{
                width: 27,
                height: 27,
                color: "error.main",
                borderRadius: 1.5,
              }}
            >
              <DeleteOutlinedIcon sx={{ fontSize: 17 }} />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>

      {/* Second row: quantity and price */}
      <Stack
        direction="row"
        sx={{
          alignItems: "center",
          justifyContent: "space-between",
          gap: 0.75,
          mt: 0.75,
        }}
      >
        <Stack
          direction="row"
          sx={{
            alignItems: "center",
            gap: 0.25,
            p: 0.25,
            borderRadius: 1.5,
            bgcolor: "primary.main",
            justifyContent: "center",
          }}
        >
          <IconButton
            size="small"
            disabled={item.quantity <= 1}
            onClick={() => onQuantityChange(item.foodId, item.quantity - 1)}
            sx={{
              width: 23,
              height: 23,
              color: "white",
              "&.Mui-disabled": {
                color: "rgba(255,255,255,0.35)",
              },
            }}
          >
            <RemoveIcon sx={{ fontSize: 15 }} />
          </IconButton>

          <Typography
            variant="caption"
            sx={{
              minWidth: 20,
              textAlign: "center",
              color: "white",
              fontWeight: 600,
            }}
          >
            {item.quantity}
          </Typography>

          <IconButton
            size="small"
            onClick={() => onQuantityChange(item.foodId, item.quantity + 1)}
            sx={{
              width: 23,
              height: 23,
              color: "white",
            }}
          >
            <AddIcon sx={{ fontSize: 15 }} />
          </IconButton>
        </Stack>

        <Box sx={{ minWidth: 0, textAlign: "left" }}>
          <Typography
            variant="body2"
            sx={{
              color: "primary.dark",
              fontWeight: 900,
              whiteSpace: "nowrap",
            }}
          >
            {formatPrice(item.unitPrice * item.quantity)}
          </Typography>
        </Box>
      </Stack>

      {/* Optional description */}
      {showDescription && (
        <TextField
          fullWidth
          size="small"
          multiline
          maxRows={2}
          value={item.description}
          placeholder="توضیحات سفارش..."
          onChange={(event) =>
            onDescriptionChange(item.foodId, event.target.value)
          }
          sx={{
            mt: 1,
            "& .MuiOutlinedInput-root": {
              bgcolor: "background.paper",
              fontSize: 12,
              py: 0.5,
            },
          }}
        />
      )}
    </Box>
  );
};

const Orders = ({
  tableId,
  items,
  discount,
  onQuantityChange,
  onDescriptionChange,
  onRemoveItem,
  onDiscountChange,
}: OrdersProps) => {
  const subtotal = items.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  );

  const discountAmount =
    discount.type === "percent"
      ? subtotal * (Math.min(100, Math.max(0, discount.value)) / 100)
      : Math.min(subtotal, Math.max(0, discount.value));

  const total = Math.max(0, subtotal - discountAmount);

  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        minWidth: 0,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        bgcolor: "background.paper",
        borderRadius: 2.5,
        border: "1px solid",
        borderColor: "rgba(23,79,74,0.22)",
        boxShadow: "0 3px 14px rgba(23,79,74,0.07)",
      }}
    >
      {/* Header */}
      <Stack
        direction="row"
        sx={{
          flexShrink: 0,
          alignItems: "center",
          justifyContent: "space-between",
          px: 2,
          py: 1.25,
          bgcolor: "primary.main",
          color: "primary.contrastText",
        }}
      >
        <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
          <ReceiptLongIcon />

          <Box>
            <Typography
              variant="subtitle1"
              sx={{ color: "white", fontWeight: 800, lineHeight: 1.3 }}
            >
              سفارشات
            </Typography>

            <Typography
              variant="caption"
              sx={{ color: "rgba(255,255,255,0.72)" }}
            >
              {tableId !== null ? `میز شماره ${tableId}` : "میزی انتخاب نشده"}
            </Typography>
          </Box>
        </Stack>

        <Box
          sx={{
            px: 1.5,
            py: 0.5,
            borderRadius: 1.5,
            bgcolor: "rgba(255,255,255,0.15)",
            border: "1px solid rgba(255,255,255,0.2)",
          }}
        >
          <Typography variant="body2" sx={{ color: "white", fontWeight: 700 }}>
            {items.length} آیتم
          </Typography>
        </Box>
      </Stack>

      {/* Order items */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          p: 1.25,
          scrollbarWidth: "thin",
          scrollbarColor: "#899690 transparent",
          "&::-webkit-scrollbar": { width: 5 },
          "&::-webkit-scrollbar-thumb": {
            bgcolor: "grey.400",
            borderRadius: 10,
          },
        }}
      >
        {tableId === null ? (
          <Stack
            sx={{
              height: "100%",
              minHeight: 150,
              alignItems: "center",
              justifyContent: "center",
              gap: 1,
              color: "text.secondary",
            }}
          >
            <ReceiptLongIcon sx={{ fontSize: 38, color: "primary.main" }} />
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              ابتدا یک میز انتخاب کنید
            </Typography>
          </Stack>
        ) : items.length === 0 ? (
          <Stack
            sx={{
              height: "100%",
              minHeight: 150,
              alignItems: "center",
              justifyContent: "center",
              gap: 1,
            }}
          >
            <Box
              sx={{
                width: 52,
                height: 52,
                display: "grid",
                placeItems: "center",
                borderRadius: 2,
                bgcolor: "primary.light",
                color: "primary.dark",
              }}
            >
              <ReceiptLongIcon sx={{ fontSize: 27 }} />
            </Box>

            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              سفارش خالی است
            </Typography>

            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              محصولات را از سایدبار اضافه کنید.
            </Typography>
          </Stack>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fill, minmax(min(100%, 230px), 1fr))",
              gap: 1,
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

      {/* Fixed summary */}
      <Box
        sx={{
          flexShrink: 0,
          px: 1.5,
          py: 1,
          bgcolor: "rgba(23,79,74,0.055)",
          borderTop: "1px solid",
          borderColor: "rgba(23,79,74,0.16)",
        }}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          sx={{
            alignItems: { xs: "stretch", md: "center" },
            gap: 1.5,
          }}
        >
          {/* Discount */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="caption"
              sx={{
                display: "block",
                color: "primary.dark",
                fontWeight: 800,
                mb: 0.5,
              }}
            >
              تخفیف
            </Typography>

            <Stack
              direction="row"
              spacing={1}
              sx={{
                alignItems: "center",
                p: 0.5,
                borderRadius: 2.5,
                bgcolor: "grey.100",
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <ToggleButtonGroup
                exclusive
                size="small"
                value={discount.type}
                onChange={(_, value) => {
                  if (value) {
                    onDiscountChange({ ...discount, type: value });
                  }
                }}
                sx={{
                  gap: 0.5,
                  "& .MuiToggleButtonGroup-grouped": {
                    border: 0,
                    borderRadius: "8px !important",
                    mx: 0,
                  },
                  "& .MuiToggleButton-root": {
                    px: 1.5,
                    py: 0.8,
                    color: "text.secondary",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    textTransform: "none",
                    gap: 0.7,
                  },
                  "& .MuiToggleButton-root.Mui-selected": {
                    bgcolor: "primary.main",
                    color: "common.white",
                    boxShadow: "0 2px 6px rgba(23, 79, 74, 0.2)",
                    "&:hover": {
                      bgcolor: "primary.dark",
                    },
                  },
                }}
              >
                <ToggleButton value="amount">
                  <PaymentsOutlinedIcon sx={{ fontSize: 17 }} />
                  مبلغ
                </ToggleButton>

                <ToggleButton value="percent">
                  <PercentIcon sx={{ fontSize: 17 }} />
                  درصد
                </ToggleButton>
              </ToggleButtonGroup>
            </Stack>

            <TextField
              size="small"
              type="number"
              value={discount.value}
              onChange={(event) =>
                onDiscountChange({
                  ...discount,
                  value: Math.max(0, Number(event.target.value)),
                })
              }
              placeholder="مقدار تخفیف"
              sx={{
                width: 150,
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2.5,
                  bgcolor: "background.paper",
                },
              }}
            />
          </Box>

          {/* Total */}
          <Box
            sx={{
              flex: 1.2,
              minWidth: 0,
              p: 1.25,
              borderRadius: 2,
              bgcolor: "primary.main",
              color: "white",
            }}
          >
            <Stack spacing={0.5}>
              <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                <Typography
                  variant="caption"
                  sx={{ color: "rgba(255,255,255,0.7)" }}
                >
                  جمع سفارش
                </Typography>

                <Typography variant="caption" sx={{ fontWeight: 700 }}>
                  {formatPrice(subtotal)}
                </Typography>
              </Stack>

              <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                <Typography
                  variant="caption"
                  sx={{ color: "rgba(255,255,255,0.7)" }}
                >
                  تخفیف
                </Typography>

                <Typography
                  variant="caption"
                  sx={{ color: "#A9E8C9", fontWeight: 700 }}
                >
                  - {formatPrice(discountAmount)}
                </Typography>
              </Stack>

              <Divider sx={{ borderColor: "rgba(255,255,255,0.2)" }} />

              <Stack
                direction="row"
                sx={{
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1,
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: 800 }}>
                  مبلغ نهایی
                </Typography>

                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 900, whiteSpace: "nowrap" }}
                >
                  {formatPrice(total)}
                </Typography>
              </Stack>
            </Stack>
          </Box>
        </Stack>
      </Box>
    </Box>
  );
};

export default Orders;
