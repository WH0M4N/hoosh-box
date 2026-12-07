import { useEffect, useRef, useState } from "react";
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
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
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
 
interface OrdersProps {
  tableId: number | null;
  items: OrderItem[];
  discount: OrderDiscount;
  onQuantityChange: (foodId: number, quantity: number) => void;
  onDescriptionChange: (foodId: number, description: string) => void;
  onRemoveItem: (foodId: number) => void;
  onDiscountChange: (discount: OrderDiscount) => void;
  /** Optional: wire this to your "submit order" API call. */
  onSubmit?: () => void;
}
 
/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
 
/** Smoothly counts a number toward its new value (skipped for reduced motion). */
const useCountUp = (target: number, duration = 380) => {
  const [value, setValue] = useState(target);
  const current = useRef(target);
 
  useEffect(() => {
    const reduce = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
 
    if (reduce) {
      current.current = target;
      setValue(target);
      return;
    }
 
    const from = current.current;
    const start = performance.now();
    let frame = 0;
 
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      current.current = from + (target - from) * eased;
      setValue(current.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
 
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
 
  return value;
};
 
/** Amount / percent switch with a sliding thumb. */
const DiscountTypeSwitch = ({
  value,
  onChange,
}: {
  value: OrderDiscount["type"];
  onChange: (type: OrderDiscount["type"]) => void;
}) => {
  const options: { value: OrderDiscount["type"]; label: string }[] = [
    { value: "amount", label: "مبلغ" },
    { value: "percent", label: "درصد" },
  ];
 
  return (
    <Box
      role="radiogroup"
      aria-label="نوع تخفیف"
      sx={{
        position: "relative",
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        width: 132,
        height: 40,
        p: "3px",
        borderRadius: "12px",
        bgcolor: "rgba(255,255,255,0.14)",
        direction: "rtl",
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: "absolute",
          top: 3,
          bottom: 3,
          width: "calc(50% - 3px)",
          insetInlineStart: value === "amount" ? "3px" : "50%",
          borderRadius: "9px",
          bgcolor: "common.white",
          boxShadow: "0 2px 6px rgba(0,0,0,0.25)",
          transition: "inset-inline-start 240ms cubic-bezier(0.4, 0, 0.2, 1)",
          ...calm,
        }}
      />
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <ButtonBase
            key={option.value}
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            sx={{
              position: "relative",
              zIndex: 1,
              borderRadius: "9px",
              fontSize: 13,
              fontWeight: 800,
              color: selected ? tokens.text : "rgba(255,255,255,0.85)",
              transition: "color 200ms ease",
              ...focusRing,
              ...calm,
            }}
          >
            {option.label}
          </ButtonBase>
        );
      })}
    </Box>
  );
};
 
/* ------------------------------------------------------------------ */
/* Single order line                                                   */
/* ------------------------------------------------------------------ */
 
interface OrderItemCardProps {
  item: OrderItem;
  onQuantityChange: (foodId: number, quantity: number) => void;
  onDescriptionChange: (foodId: number, description: string) => void;
  onRemoveItem: (foodId: number) => void;
}
 
const iconBtn = {
  width: 30,
  height: 30,
  borderRadius: "9px",
  ...focusRing,
};
 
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
        p: 1.25,
        borderRadius: "14px",
        bgcolor: tokens.surface,
        border: `1px solid ${tokens.border}`,
        boxShadow: "0 1px 2px rgba(20,48,45,0.06)",
        transition: "border-color 150ms ease, box-shadow 150ms ease",
        "&:hover": {
          borderColor: tokens.brand,
          boxShadow: "0 4px 12px rgba(20,48,45,0.10)",
        },
        ...calm,
      }}
    >
      <Stack
        direction="row"
        sx={{ alignItems: "flex-start", justifyContent: "space-between", gap: 0.5 }}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            sx={{
              fontSize: 14.5,
              fontWeight: 800,
              color: tokens.text,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {item.name}
          </Typography>
          <Typography sx={{ fontSize: 12, color: tokens.textMuted }}>
            هر عدد {formatPrice(item.unitPrice)}
          </Typography>
        </Box>
 
        <Stack direction="row" sx={{ gap: 0.25 }}>
          <Tooltip title="توضیحات">
            <IconButton
              size="small"
              aria-label="توضیحات"
              aria-pressed={showDescription}
              onClick={() => setShowDescription((previous) => !previous)}
              sx={{
                ...iconBtn,
                color: showDescription ? tokens.brand : tokens.textMuted,
                bgcolor: showDescription ? tokens.brandSoft : "transparent",
              }}
            >
              <EditNoteOutlinedIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Tooltip>
 
          <Tooltip title="حذف محصول">
            <IconButton
              size="small"
              aria-label="حذف محصول"
              onClick={() => onRemoveItem(item.foodId)}
              sx={{
                ...iconBtn,
                color: tokens.busy,
                "&:hover": { bgcolor: tokens.busySoft },
              }}
            >
              <DeleteOutlinedIcon sx={{ fontSize: 19 }} />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>
 
      <Stack
        direction="row"
        sx={{ alignItems: "center", justifyContent: "space-between", mt: 1 }}
      >
        <Stack
          direction="row"
          sx={{
            alignItems: "center",
            gap: 0.25,
            p: 0.35,
            borderRadius: "11px",
            bgcolor: tokens.brandSoft,
          }}
        >
          <IconButton
            size="small"
            aria-label="کم کردن"
            disabled={item.quantity <= 1}
            onClick={() => onQuantityChange(item.foodId, item.quantity - 1)}
            sx={{
              width: 28,
              height: 28,
              borderRadius: "8px",
              color: tokens.brand,
              "&.Mui-disabled": { color: "rgba(23,79,74,0.3)" },
              ...focusRing,
            }}
          >
            <RemoveRoundedIcon sx={{ fontSize: 18 }} />
          </IconButton>
 
          <Typography
            sx={{
              minWidth: 26,
              textAlign: "center",
              fontWeight: 800,
              fontSize: 14,
              color: tokens.text,
            }}
          >
            {fa(item.quantity)}
          </Typography>
 
          <IconButton
            size="small"
            aria-label="اضافه کردن"
            onClick={() => onQuantityChange(item.foodId, item.quantity + 1)}
            sx={{
              width: 28,
              height: 28,
              borderRadius: "8px",
              color: "common.white",
              bgcolor: tokens.brand,
              "&:hover": { bgcolor: tokens.ink },
              ...focusRing,
            }}
          >
            <AddRoundedIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Stack>
 
        <Typography
          sx={{
            fontWeight: 900,
            fontSize: 14.5,
            color: tokens.text,
            whiteSpace: "nowrap",
          }}
        >
          {formatPrice(item.unitPrice * item.quantity)}
        </Typography>
      </Stack>
 
      <Collapse in={showDescription} unmountOnExit>
        <TextField
          fullWidth
          size="small"
          multiline
          maxRows={2}
          value={item.description}
          placeholder="توضیحات سفارش، مثلاً بدون شکر"
          onChange={(event) =>
            onDescriptionChange(item.foodId, event.target.value)
          }
          sx={{
            mt: 1,
            "& .MuiOutlinedInput-root": {
              bgcolor: "#F6F9F8",
              fontSize: 12.5,
              borderRadius: "10px",
              py: 0.5,
            },
          }}
        />
      </Collapse>
    </Box>
  );
};
 
/* ------------------------------------------------------------------ */
/* Orders panel                                                        */
/* ------------------------------------------------------------------ */
 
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
        {/* Discount editor – slides open only when needed */}
        <Collapse in={discountOpen} timeout={260}>
          <Stack
            direction="row"
            sx={{
              alignItems: "center",
              gap: 1,
              pt: 1.25,
              pb: 1.25,
              borderBottom: "1px solid rgba(255,255,255,0.14)",
            }}
          >
            <DiscountTypeSwitch
              value={discount.type}
              onChange={(type) => onDiscountChange({ type, value: 0 })}
            />
 
            <TextField
              size="small"
              type="number"
              autoFocus={discountOpen}
              value={discount.value === 0 ? "" : discount.value}
              onChange={(event) => {
                const raw = Math.max(0, Number(event.target.value));
                onDiscountChange({
                  ...discount,
                  value: discount.type === "percent" ? Math.min(100, raw) : raw,
                });
              }}
              placeholder={discount.type === "percent" ? "مثلاً ۱۰" : "مبلغ تخفیف"}
              slotProps={{
                htmlInput: { min: 0, inputMode: "numeric" },
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <Typography sx={{ fontSize: 12, color: tokens.textMuted }}>
                        {discount.type === "percent" ? "٪" : "تومان"}
                      </Typography>
                    </InputAdornment>
                  ),
                },
              }}
              sx={{
                flex: 1,
                minWidth: 0,
                maxWidth: 220,
                "& .MuiOutlinedInput-root": {
                  height: 40,
                  borderRadius: "12px",
                  bgcolor: "common.white",
                  fontWeight: 700,
                },
              }}
            />
 
            <Tooltip title="حذف تخفیف">
              <span>
                <IconButton
                  aria-label="حذف تخفیف"
                  disabled={!hasDiscount}
                  onClick={() => onDiscountChange({ ...discount, value: 0 })}
                  sx={{
                    width: 36,
                    height: 36,
                    color: "rgba(255,255,255,0.85)",
                    "&.Mui-disabled": { color: "rgba(255,255,255,0.25)" },
                    ...focusRing,
                  }}
                >
                  <CloseRoundedIcon sx={{ fontSize: 19 }} />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
        </Collapse>
 
        <Stack
          direction="row"
          sx={{ alignItems: "center", gap: 1.5, py: 1.25, flexWrap: "wrap" }}
        >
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
              color: hasDiscount ? tokens.accentInk : "rgba(255,255,255,0.92)",
              bgcolor: hasDiscount ? tokens.accent : "rgba(255,255,255,0.1)",
              border: "1px solid",
              borderColor: hasDiscount ? tokens.accent : "rgba(255,255,255,0.16)",
              transition: "background-color 200ms ease, color 200ms ease",
              "&:hover": {
                bgcolor: hasDiscount ? tokens.accentHover : "rgba(255,255,255,0.18)",
              },
              ...focusRing,
              ...calm,
            }}
          >
            <LocalOfferOutlinedIcon sx={{ fontSize: 18 }} />
            {discountLabel}
            <ExpandLessRoundedIcon
              sx={{
                fontSize: 18,
                transform: discountOpen ? "rotate(0deg)" : "rotate(180deg)",
                transition: "transform 260ms ease",
              }}
            />
          </ButtonBase>
 
          {/* Final amount, with the saved amount popping in beside the label */}
          <Box sx={{ flex: 1, minWidth: 160 }}>
            <Stack direction="row" sx={{ alignItems: "center", gap: 0.75, height: 20 }}>
              <Typography sx={{ fontSize: 12.5, color: "rgba(255,255,255,0.72)" }}>
                مبلغ نهایی
              </Typography>
 
              <Collapse in={discountAmount > 0} orientation="horizontal" timeout={300}>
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
      </Box>
    </Box>
  );
};
 
export default Orders;
 