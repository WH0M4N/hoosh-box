import {
  Box,
  Button,
  Chip,
  IconButton,
  InputAdornment,
  LinearProgress,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import type {
  OrderItem,
  OrderDiscount,
  DiscountType,
} from "../../types/orders";
import type { Bill, BillCalculations } from "../../types/settlement";
import { tokens, formatPrice } from "../../ui/tokens";
import { formatNumber, clamp } from "../../utils/settlement.helpers";

interface BillCardProps {
  bill: Bill;
  index: number;
  items: OrderItem[];
  calculations: BillCalculations;
  color: string;
  taxRate: number;
  unassignedQuantities: Record<number, number>;
  canRemove: boolean;
  flashKey?: number | null;
  onNameChange: (name: string) => void;
  onDiscountChange: (discount: OrderDiscount) => void;
  onAllocationChange: (foodId: number, direction: 1 | -1) => void;
  onRemove: () => void;
  onPayment: () => void;
}

const compactFieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
    fontSize: 13,
    bgcolor: alpha(tokens.ink, 0.03),
    transition: "background-color .15s ease",
    "& fieldset": { borderColor: "transparent" },
    "&:hover fieldset": {
      borderColor: alpha(tokens.ink, 0.1),
    },
    "&.Mui-focused": {
      bgcolor: "background.paper",
    },
    "&.Mui-focused fieldset": {
      borderColor: tokens.ink,
      borderWidth: 1,
    },
  },
  "& .MuiInputBase-input": {
    py: 1,
  },
};

const QuantityStepper = ({
  quantity,
  color,
  disableMinus,
  disablePlus,
  onMinus,
  onPlus,
}: {
  quantity: number;
  color: string;
  disableMinus: boolean;
  disablePlus: boolean;
  onMinus: () => void;
  onPlus: () => void;
}) => (
  <Box
    sx={{
      display: "inline-flex",
      alignItems: "center",
      borderRadius: "999px",
      bgcolor: alpha(tokens.ink, 0.06),
      p: "2px",
    }}
  >
    <IconButton
      size="small"
      aria-label="کم کردن"
      disabled={disableMinus}
      onClick={onMinus}
      sx={{ width: 24, height: 24 }}
    >
      <RemoveRoundedIcon sx={{ fontSize: 15 }} />
    </IconButton>

    <Typography
      sx={{
        fontSize: 12,
        fontWeight: 800,
        minWidth: 22,
        textAlign: "center",
      }}
    >
      {formatNumber(quantity)}
    </Typography>

    <IconButton
      size="small"
      aria-label="اضافه کردن"
      disabled={disablePlus}
      onClick={onPlus}
      sx={{
        width: 24,
        height: 24,
        bgcolor: disablePlus ? "transparent" : color,
        color: "common.white",
        "&:hover": { bgcolor: color },
        "&.Mui-disabled": { bgcolor: "transparent" },
      }}
    >
      <AddRoundedIcon sx={{ fontSize: 15 }} />
    </IconButton>
  </Box>
);

const Row = ({
  label,
  value,
  valueColor,
  dim,
}: {
  label: string;
  value: string;
  valueColor?: string;
  dim?: boolean;
}) => (
  <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
    <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
      {label}
    </Typography>

    <Typography
      sx={{
        fontSize: 11,
        fontWeight: 600,
        color: dim ? "text.disabled" : valueColor,
      }}
    >
      {value}
    </Typography>
  </Box>
);

const statusMeta = {
  unpaid: {
    label: "پرداخت نشده",
    color: "text.secondary",
    bg: alpha(tokens.ink, 0.07),
  },
  partial: {
    label: "پرداخت ناقص",
    color: "warning.dark",
    bg: "rgba(237,108,2,0.12)",
  },
  settled: {
    label: "تسویه شد",
    color: "success.dark",
    bg: "rgba(46,125,50,0.12)",
  },
};

const BillCard = ({
  bill,
  index,
  items,
  calculations,
  color,
  taxRate,
  unassignedQuantities,
  canRemove,
  flashKey,
  onNameChange,
  onDiscountChange,
  onAllocationChange,
  onRemove,
  onPayment,
}: BillCardProps) => {
  const {
    subtotal,
    globalDiscount,
    discount,
    tax,
    total,
    paid,
    remaining,
    status,
    paidPercent,
  } = calculations;

  const locked = bill.payments.length > 0;
  const meta = statusMeta[status];

  const paymentSummary = bill.payments
    .map(
      (payment) =>
        `${payment.method === "card" ? "کارت" : "نقدی"} ${formatNumber(payment.amount)}`,
    )
    .join(" · ");

  const compactFieldSxLocal = {
    ...compactFieldSx,
  };

  return (
    <Box
      sx={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        gap: 1.25,
        p: 1.5,
        bgcolor:
          status === "settled" ? alpha(tokens.free, 0.06) : "background.paper",
        border: `1px solid ${
          status === "settled" ? tokens.free : alpha(tokens.ink, 0.1)
        }`,
        borderRadius: "20px",
        boxShadow: `0 1px 2px ${alpha(tokens.ink, 0.06)}, 0 12px 26px -16px ${alpha(tokens.ink, 0.3)}`,
        backgroundImage:
          status === "settled"
            ? "none"
            : `linear-gradient(180deg, ${alpha(color, 0.09)} 0%, transparent 110px)`,
        minWidth: 0,
        overflow: "hidden",
        transition: "border-color .3s ease, background-color .3s ease",
      }}
    >
      {/* Allocation feedback */}
      {flashKey != null && (
        <Box
          key={flashKey}
          aria-hidden
          sx={{
            position: "absolute",
            inset: 0,
            borderRadius: "inherit",
            pointerEvents: "none",
            bgcolor: alpha(color, 0.07),
            boxShadow: `inset 0 0 0 2px ${color}`,
            animation: "settlementFlash .8s ease-out forwards",
            "@keyframes settlementFlash": {
              from: { opacity: 1 },
              to: { opacity: 0 },
            },
          }}
        />
      )}

      {/* Header */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Box
          sx={{
            width: 32,
            height: 32,
            flexShrink: 0,
            borderRadius: "11px",
            display: "grid",
            placeItems: "center",
            fontSize: 13,
            fontWeight: 900,
            bgcolor: alpha(color, 0.16),
            color,
          }}
        >
          {status === "settled" ? (
            <CheckCircleRoundedIcon sx={{ fontSize: 18 }} />
          ) : locked ? (
            <LockOutlinedIcon sx={{ fontSize: 16 }} />
          ) : (
            formatNumber(index + 1)
          )}
        </Box>

        <TextField
          size="small"
          fullWidth
          value={bill.name}
          disabled={locked}
          placeholder={`فاکتور ${formatNumber(index + 1)}`}
          onChange={(event) => onNameChange(event.target.value)}
          sx={compactFieldSxLocal}
        />

        <IconButton
          size="small"
          aria-label="حذف فاکتور"
          disabled={!canRemove || locked}
          onClick={onRemove}
        >
          <DeleteOutlineRoundedIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Assigned products */}
      <Box
        sx={{
          height: 148,
          overflowY: "auto",
          scrollbarGutter: "stable",
          display: "flex",
          flexDirection: "column",
          gap: 1,
        }}
      >
        {items.map((item) => {
          const quantity = bill.allocations[item.foodId] ?? 0;

          if (quantity === 0) return null;

          return (
            <Box
              key={item.foodId}
              sx={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr) auto 78px",
                gap: 1,
                alignItems: "center",
                minHeight: 30,
              }}
            >
              <Typography noWrap sx={{ fontSize: 12, fontWeight: 600 }}>
                {item.name}
              </Typography>

              <QuantityStepper
                quantity={quantity}
                color={color}
                disableMinus={locked}
                disablePlus={
                  locked || (unassignedQuantities[item.foodId] ?? 0) < 1
                }
                onMinus={() => onAllocationChange(item.foodId, -1)}
                onPlus={() => onAllocationChange(item.foodId, 1)}
              />

              <Typography
                sx={{
                  fontSize: 11,
                  fontWeight: 700,
                  textAlign: "left",
                }}
              >
                {formatNumber(item.unitPrice * quantity)}
              </Typography>
            </Box>
          );
        })}

        {subtotal === 0 && (
          <Box
            sx={{
              flex: 1,
              display: "grid",
              placeItems: "center",
              textAlign: "center",
              borderRadius: "14px",
              border: `1px dashed ${alpha(color, 0.5)}`,
              color: "text.secondary",
              fontSize: 11.5,
              px: 2,
            }}
          >
            <Typography variant="caption">
              محصولی در این فاکتور نیست.
              <br />
              از بخش بالا محصول اضافه کنید.
            </Typography>
          </Box>
        )}
      </Box>

      {/* Personal discount */}
      <Box>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            mb: 0.5,
          }}
        >
          <Typography sx={{ fontSize: 11.5, fontWeight: 700 }}>
            تخفیف این فاکتور
          </Typography>

          <Typography
            sx={{
              fontSize: 11,
              fontWeight: 700,
              color: discount > 0 ? "success.main" : "text.disabled",
            }}
          >
            {discount > 0 ? `− ${formatPrice(discount)}` : "—"}
          </Typography>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "92px minmax(0, 1fr)",
            gap: 0.75,
          }}
        >
          <TextField
            select
            size="small"
            value={bill.discount.type}
            disabled={locked}
            onChange={(event) =>
              onDiscountChange({
                ...bill.discount,
                type: event.target.value as DiscountType,
              })
            }
            sx={compactFieldSxLocal}
          >
            <MenuItem value="amount">ثابت</MenuItem>
            <MenuItem value="percent">درصد</MenuItem>
          </TextField>

          <TextField
            size="small"
            type="number"
            value={bill.discount.value === 0 ? "" : bill.discount.value}
            disabled={locked}
            placeholder={
              bill.discount.type === "percent" ? "درصد تخفیف" : "مبلغ تخفیف"
            }
            onChange={(event) =>
              onDiscountChange({
                ...bill.discount,
                value: clamp(
                  Number(event.target.value),
                  0,
                  bill.discount.type === "percent" ? 100 : subtotal,
                ),
              })
            }
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
                      {bill.discount.type === "percent" ? "٪" : "تومان"}
                    </Typography>
                  </InputAdornment>
                ),
              },
              htmlInput: {
                min: 0,
                max: bill.discount.type === "percent" ? 100 : undefined,
              },
            }}
            sx={compactFieldSxLocal}
          />
        </Box>
      </Box>

      {/* Price breakdown */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 0.5,
          pt: 1.25,
          borderTop: `1px solid ${alpha(tokens.ink, 0.1)}`,
        }}
      >
        <Row
          label="جمع محصولات"
          value={formatPrice(subtotal)}
          dim={subtotal === 0}
        />

        <Row
          label="سهم تخفیف کل سفارش"
          value={globalDiscount > 0 ? `− ${formatPrice(globalDiscount)}` : "—"}
          valueColor="success.main"
          dim={globalDiscount <= 0}
        />

        {taxRate > 0 && (
          <Row
            label={`مالیات (${formatNumber(taxRate)}٪)`}
            value={formatPrice(tax)}
            dim={tax === 0}
          />
        )}

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            mt: 0.5,
          }}
        >
          <Typography sx={{ fontSize: 12, fontWeight: 800 }}>
            مبلغ نهایی
          </Typography>

          <Typography
            sx={{
              fontSize: 16,
              fontWeight: 900,
              color: tokens.ink,
            }}
          >
            {formatPrice(total)}
          </Typography>
        </Box>
      </Box>

      {/* Payment progress */}
      <Box>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 0.75,
          }}
        >
          <Chip
            size="small"
            label={meta.label}
            sx={{
              height: 22,
              fontSize: 10.5,
              fontWeight: 700,
              bgcolor: meta.bg,
              color: meta.color,
            }}
          />

          <Typography sx={{ fontSize: 11, fontWeight: 700 }}>
            {formatNumber(paid)} از {formatNumber(total)}
          </Typography>
        </Box>

        <LinearProgress
          variant="determinate"
          value={clamp(paidPercent, 0, 100)}
          sx={{
            height: 5,
            borderRadius: 999,
            bgcolor: alpha(tokens.ink, 0.08),
            "& .MuiLinearProgress-bar": {
              borderRadius: 999,
              bgcolor: status === "settled" ? tokens.free : "warning.main",
            },
          }}
        />

        <Typography
          noWrap
          title={paymentSummary}
          sx={{
            mt: 0.5,
            minHeight: 16,
            fontSize: 10.5,
            color: "text.secondary",
          }}
        >
          {paymentSummary || "\u00A0"}
        </Typography>
      </Box>

      <Button
        fullWidth
        variant={paid > 0 ? "outlined" : "contained"}
        disabled={remaining === 0 || subtotal === 0}
        startIcon={<PaymentsOutlinedIcon />}
        onClick={onPayment}
        sx={{
          mt: "auto",
          minHeight: 40,
          borderRadius: "12px",
          fontSize: 12.5,
          fontWeight: 800,
          boxShadow: "none",
          ...(paid > 0
            ? {
                borderColor: alpha(tokens.ink, 0.1),
                color: "text.primary",
              }
            : {
                bgcolor: tokens.ink,
                "&:hover": {
                  bgcolor: tokens.ink,
                  boxShadow: "none",
                },
              }),
        }}
      >
        {paid > 0 ? "ادامه پرداخت" : "ثبت پرداخت"}
      </Button>
    </Box>
  );
};

export default BillCard;
