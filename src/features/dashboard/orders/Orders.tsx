import { useState } from "react";
import {
  Box,
  Button,
  ButtonBase,
  Collapse,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import TableBarOutlinedIcon from "@mui/icons-material/TableBarOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import ExpandLessRoundedIcon from "@mui/icons-material/ExpandLessRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import type { OrderDiscount, OrderItem } from "../../../types/orders";
import {
  calm,
  fa,
  focusRing,
  formatPrice,
  thinScroll,
  tokens,
} from "../../../ui/tokens";
import useCountUp from "../../../hooks/useCountUp";
import DiscountTypeSwitch from "../../../components/dashboard/orders/DiscountTypeSwitch";
import OrderItemCard from "../../../components/dashboard/orders/OrderItemCard";
import { Grow } from "@mui/material";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import KeyboardArrowUpRoundedIcon from "@mui/icons-material/KeyboardArrowUpRounded";
import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";

interface OrdersProps {
  tableId: number | null;
  items: OrderItem[];
  discount: OrderDiscount;
  onQuantityChange: (foodId: number, quantity: number) => void;
  onDescriptionChange: (foodId: number, description: string) => void;
  onRemoveItem: (foodId: number) => void;
  onDiscountChange: (discount: OrderDiscount) => void;
  onSubmit?: () => void;
}

const Orders = ({
  tableId,
  items,
  discount,
  onQuantityChange,
  onDescriptionChange,
  onRemoveItem,
  onDiscountChange,
  onSubmit,
}: OrdersProps) => {
  const [discountOpen, setDiscountOpen] = useState(false);

  const glassChip = {
    width: 34,
    height: 34,
    color: "common.white",
    bgcolor: "rgba(255,255,255,0.16)",
    border: "1px solid rgba(255,255,255,0.3)",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.35)",
    transition: "background-color 200ms ease, border-color 200ms ease",
    "&:hover": {
      bgcolor: "rgba(255,255,255,0.28)",
      borderColor: "rgba(255,255,255,0.5)",
    },
    "&.Mui-disabled": {
      color: "rgba(255,255,255,0.3)",
      bgcolor: "rgba(255,255,255,0.06)",
      borderColor: "rgba(255,255,255,0.12)",
      boxShadow: "none",
    },
    ...focusRing,
  } as const;

  const step = discount.type === "percent" ? 1 : 1000;

  const stepDiscount = (direction: 1 | -1) => {
    const next = discount.value + direction * step;
    onDiscountChange({
      ...discount,
      value:
        discount.type === "percent"
          ? Math.min(100, Math.max(0, next))
          : Math.max(0, next),
    });
  };

  const stepperButton = {
    width: 20,
    height: 12,
    borderRadius: "5px",
    color: "common.white",
    bgcolor: "rgba(255,255,255,0.16)",
    border: "1px solid rgba(255,255,255,0.28)",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3)",
    transition: "background-color 150ms ease",
    "&:hover": { bgcolor: "rgba(255,255,255,0.3)" },
    "&:active": { bgcolor: "rgba(255,255,255,0.4)" },
    "&.Mui-disabled": {
      color: "rgba(255,255,255,0.28)",
      bgcolor: "rgba(255,255,255,0.05)",
      boxShadow: "none",
    },
  } as const;

  const subtotal = items.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  );

  const discountAmount =
    discount.type === "percent"
      ? subtotal * (Math.min(100, Math.max(0, discount.value)) / 100)
      : Math.min(subtotal, Math.max(0, discount.value));

  const total = Math.max(0, subtotal - discountAmount);
  const animatedTotal = useCountUp(total);
  const canSubmit = tableId !== null && items.length > 0;
  const hasDiscount = discount.value > 0;

  const discountLabel = hasDiscount
    ? discount.type === "percent"
      ? `تخفیف ${fa(discount.value)}٪`
      : `تخفیف ${fa(discount.value)}`
    : "تخفیف";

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
        bgcolor: tokens.surface,
        borderRadius: "20px",
        border: `1px solid ${tokens.border}`,
        boxShadow: "0 6px 20px rgba(20,48,45,0.08)",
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
          py: 1,
          borderBottom: `1px solid ${tokens.border}`,
        }}
      >
        <Stack direction="row" sx={{ alignItems: "center", gap: 1.25 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              display: "grid",
              placeItems: "center",
              borderRadius: "11px",
              bgcolor: tableId !== null ? tokens.brand : tokens.brandSoft,
              color: tableId !== null ? "common.white" : tokens.brand,
            }}
          >
            <TableBarOutlinedIcon sx={{ fontSize: 21 }} />
          </Box>

          <Typography
            sx={{ fontSize: 16, fontWeight: 900, color: tokens.text }}
          >
            {tableId !== null ? `میز ${fa(tableId)}` : "سفارش جدید"}
          </Typography>
        </Stack>

        <Box
          sx={{
            px: 1.5,
            py: 0.4,
            borderRadius: "999px",
            bgcolor: tokens.brandSoft,
            color: tokens.brand,
          }}
        >
          <Typography sx={{ fontSize: 13, fontWeight: 800 }}>
            {fa(items.length)} آیتم
          </Typography>
        </Box>
      </Stack>

      {/* Items – takes all remaining space */}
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

      {/* Action bar: discount, total and submit live together */}
      <Box
        sx={{
          flexShrink: 0,
          m: 1.25,
          px: 1.5,
          borderRadius: "16px",
          color: "common.white",
          background: `linear-gradient(160deg, ${tokens.brand} 0%, ${tokens.ink} 100%)`,
        }}
      >
        <Stack
          direction="row"
          sx={{ alignItems: "center", gap: 1.5, py: 1.25, flexWrap: "wrap" }}
        >
          <Box sx={{ position: "relative" }}>
            <Grow
              in={discountOpen}
              timeout={220}
              unmountOnExit
              style={{ transformOrigin: "bottom center" }}
            >
              <Stack
                direction="row"
                sx={{
                  position: "absolute",
                  bottom: "calc(100% + 10px)",
                  insetInlineStart: 0,
                  zIndex: 5,
                  alignItems: "center",
                  gap: 0.75,
                  p: 0.5,
                  width: "max-content",
                  borderRadius: "18px",
                  // tinted glass: translucent body + blur
                  bgcolor: "rgba(16,44,40,0.55)",
                  backdropFilter: "blur(6px) saturate(120%)",
                  WebkitBackdropFilter: "blur(6px) saturate(120%)",
                  border: "1px solid rgba(255,255,255,0.35)",
                  boxShadow: [
                    "inset 0 1px 0 rgba(255,255,255,0.55)", // top rim light
                    "inset 0 -1px 0 rgba(255,255,255,0.08)",
                    "0 16px 36px rgba(8,28,25,0.35)",
                  ].join(", "),
                  // glossy highlight sitting behind the content
                  "&::before": {
                    content: '""',
                    position: "absolute",
                    inset: 0,
                    zIndex: -1,
                    borderRadius: "inherit",
                    pointerEvents: "none",
                    background:
                      "linear-gradient(180deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.04) 50%, rgba(255,255,255,0) 100%)",
                  },
                }}
              >
                <DiscountTypeSwitch
                  value={discount.type}
                  onChange={(type) => onDiscountChange({ type, value: 0 })}
                />

                <TextField
                  size="small"
                  type="number"
                  autoFocus
                  value={discount.value === 0 ? "" : discount.value}
                  onChange={(event) => {
                    const raw = Math.max(0, Number(event.target.value));
                    onDiscountChange({
                      ...discount,
                      value:
                        discount.type === "percent" ? Math.min(100, raw) : raw,
                    });
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === "Escape") {
                      setDiscountOpen(false);
                    }
                  }}
                  placeholder={discount.type === "percent" ? "۱۰" : "مبلغ"}
                  slotProps={{
                    htmlInput: { min: 0, step, inputMode: "numeric" },
                    input: {
                      endAdornment: (
                        <InputAdornment
                          position="end"
                          sx={{ gap: 0.75, marginInlineStart: 0.5 }}
                        >
                          <Typography
                            sx={{
                              fontSize: 12,
                              color: "rgba(255,255,255,0.75)",
                            }}
                          >
                            {discount.type === "percent" ? "٪" : "تومان"}
                          </Typography>

                          <Stack sx={{ gap: "2px" }}>
                            <ButtonBase
                              aria-label="افزایش تخفیف"
                              disabled={
                                discount.type === "percent" &&
                                discount.value >= 100
                              }
                              onMouseDown={(event) => event.preventDefault()}
                              onClick={() => stepDiscount(1)}
                              sx={stepperButton}
                            >
                              <KeyboardArrowUpRoundedIcon
                                sx={{ fontSize: 14 }}
                              />
                            </ButtonBase>
                            <ButtonBase
                              aria-label="کاهش تخفیف"
                              disabled={discount.value <= 0}
                              onMouseDown={(event) => event.preventDefault()}
                              onClick={() => stepDiscount(-1)}
                              sx={stepperButton}
                            >
                              <KeyboardArrowDownRoundedIcon
                                sx={{ fontSize: 14 }}
                              />
                            </ButtonBase>
                          </Stack>
                        </InputAdornment>
                      ),
                    },
                  }}
                  sx={{
                    width: discount.type === "percent" ? 126 : 166,
                    transition: "width 200ms ease",
                    // hide the native spinner
                    "& input[type=number]": { MozAppearance: "textfield" },
                    "& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button":
                      { WebkitAppearance: "none", margin: 0 },
                    "& .MuiOutlinedInput-root": {
                      "& .MuiOutlinedInput-root": {
                        height: 36,
                        borderRadius: "999px",
                        color: "common.white",
                        fontWeight: 700,
                        bgcolor: "rgba(255,255,255,0.14)",
                        paddingInlineEnd: "8px", // breathing room for the stepper
                        "& fieldset": { borderColor: "rgba(255,255,255,0.28)" },
                        "&:hover fieldset": {
                          borderColor: "rgba(255,255,255,0.5)",
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: tokens.canvas,
                          borderWidth: 1,
                        },
                      },
                      height: 36,
                      borderRadius: "999px",
                      color: "common.white",
                      fontWeight: 700,
                      bgcolor: "rgba(255,255,255,0.14)",
                      "& fieldset": { borderColor: "rgba(255,255,255,0.28)" },
                      "&:hover fieldset": {
                        borderColor: "rgba(255,255,255,0.5)",
                      },
                      "&.Mui-focused fieldset": {
                        borderColor: tokens.canvas,
                        borderWidth: 1,
                      },
                    },
                    "& input::placeholder": {
                      color: "rgba(255,255,255,0.6)",
                      opacity: 1,
                    },
                  }}
                />

                <Tooltip title="حذف تخفیف">
                  <span>
                    <IconButton
                      aria-label="حذف تخفیف"
                      disabled={!hasDiscount}
                      onClick={() =>
                        onDiscountChange({ ...discount, value: 0 })
                      }
                      sx={{
                        ...glassChip,
                        color: "#FFB9B9",
                        bgcolor: "rgba(255,110,110,0.18)",
                        borderColor: "rgba(255,150,150,0.45)",
                        "&:hover": {
                          bgcolor: "rgba(255,110,110,0.32)",
                          borderColor: "rgba(255,170,170,0.7)",
                        },
                        "&.Mui-disabled": glassChip["&.Mui-disabled"],
                      }}
                    >
                      <DeleteOutlineRoundedIcon sx={{ fontSize: 19 }} />
                    </IconButton>
                  </span>
                </Tooltip>

                <Tooltip title="بستن">
                  <IconButton
                    aria-label="بستن بخش تخفیف"
                    onClick={() => setDiscountOpen(false)}
                    sx={glassChip}
                  >
                    <CloseRoundedIcon sx={{ fontSize: 19 }} />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Grow>

            <ButtonBase
              onClick={() => setDiscountOpen((previous) => !previous)}
              aria-expanded={discountOpen}
              sx={{
                height: 42,
                px: 1.5,
                gap: 0.75,
                borderRadius: "12px",
                fontSize: 13,
                fontWeight: 700,
                color: hasDiscount ? tokens.accentInk : "common.white",
                bgcolor: hasDiscount
                  ? tokens.accent
                  : discountOpen
                    ? "rgba(255,255,255,0.28)"
                    : "rgba(255,255,255,0.16)",
                border: "1px solid",
                borderColor: hasDiscount
                  ? tokens.accent
                  : "rgba(255,255,255,0.35)",
                boxShadow: hasDiscount
                  ? "none"
                  : "inset 0 1px 0 rgba(255,255,255,0.3)",
                transition: "background-color 200ms ease, color 200ms ease",
                "&:hover": {
                  bgcolor: hasDiscount
                    ? tokens.accentHover
                    : "rgba(255,255,255,0.28)",
                },
                ...focusRing,
                ...calm,
              }}
            >
              <LocalOfferOutlinedIcon sx={{ fontSize: 18 }} />
              <Typography sx={{ fontSize: 12 }}>{discountLabel}</Typography>
              <ExpandLessRoundedIcon
                sx={{
                  fontSize: 18,
                  transform: discountOpen ? "rotate(0deg)" : "rotate(180deg)",
                  transition: "transform 260ms ease",
                }}
              />
            </ButtonBase>
          </Box>

          <Stack
            direction="row"
            sx={{ alignItems: "center", gap: 1.5, py: 1.25, flexWrap: "wrap" }}
          >
            {/* Final amount, with the saved amount popping in beside the label */}
            <Box sx={{ flex: 1, minWidth: 160 }}>
              <Stack
                direction="row"
                sx={{ alignItems: "center", gap: 0.75, height: 20 }}
              >
                <Typography
                  sx={{ fontSize: 12.5, color: "rgba(255,255,255,0.72)" }}
                >
                  مبلغ نهایی
                </Typography>

                <Collapse
                  in={discountAmount > 0}
                  orientation="horizontal"
                  timeout={300}
                >
                  <Box
                    sx={{
                      px: 0.9,
                      borderRadius: "999px",
                      whiteSpace: "nowrap",
                      bgcolor: "rgba(155,231,196,0.18)",
                      color: "#9BE7C4",
                      fontSize: 11.5,
                      fontWeight: 800,
                      lineHeight: "20px",
                    }}
                  >
                    {fa(discountAmount)} تومان تخفیف
                  </Box>
                </Collapse>
              </Stack>

              <Typography
                sx={{
                  fontSize: 22,
                  fontWeight: 900,
                  lineHeight: 1.25,
                  whiteSpace: "nowrap",
                }}
              >
                {formatPrice(animatedTotal)}
              </Typography>
            </Box>

            <Button
              disabled={!canSubmit}
              onClick={onSubmit}
              sx={{
                minHeight: 48,
                px: 3.5,
                borderRadius: "13px",
                fontSize: 15,
                fontWeight: 800,
                color: tokens.accentInk,
                bgcolor: tokens.accent,
                "&:hover": { bgcolor: tokens.accentHover },
                "&:active": { transform: "scale(0.98)" },
                "&.Mui-disabled": {
                  color: "rgba(255,255,255,0.45)",
                  bgcolor: "rgba(255,255,255,0.12)",
                },
                ...focusRing,
                ...calm,
              }}
            >
              ثبت سفارش
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Box>
  );
};

export default Orders;
