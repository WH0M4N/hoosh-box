import { useState } from "react";
import {
  Box,
  ButtonBase,
  Collapse,
  Divider,
  InputAdornment,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import { alpha, darken } from "@mui/material/styles";
import type {
  OrderItem,
  OrderDiscount,
  DiscountType,
} from "../../types/orders";
import { tokens, formatPrice } from "../../ui/tokens";
import { clamp, formatNumber } from "../../utils/settlement.helpers";

interface SettlementSummaryProps {
  items: OrderItem[];
  orderSubtotal: number;
  grandTotal: number;
  totalPaid: number;
  totalRemaining: number;
  paidPercent: number;
  canComplete: boolean;
  statusLine: string;
  globalDiscount: OrderDiscount;
  globalDiscountAmount: number;
  hasPayments: boolean;
  onGlobalDiscountChange: (discount: OrderDiscount) => void;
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

const SettlementSummary = ({
  items,
  orderSubtotal,
  grandTotal,
  totalPaid,
  totalRemaining,
  canComplete,
  statusLine,
  globalDiscount,
  globalDiscountAmount,
  hasPayments,
  onGlobalDiscountChange,
}: SettlementSummaryProps) => {
  const [orderOpen, setOrderOpen] = useState(false);

  return (
    <Box
      sx={{
        position: { md: "sticky" },
        top: 0,
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
      }}
    >
      {/* Overall summary */}
      <Box
        sx={{
          p: 2,
          borderRadius: "20px",
          bgcolor: tokens.ink,
          backgroundImage: `linear-gradient(155deg, ${tokens.ink} 0%, ${darken(tokens.ink, 0.3)} 100%)`,
          boxShadow: `0 16px 32px -18px ${alpha(tokens.ink, 0.75)}`,
          color: "common.white",
        }}
      >
        <Typography
          sx={{
            fontSize: 12,
            color: "rgba(255,255,255,0.65)",
            mb: 0.5,
          }}
        >
          مانده کل
        </Typography>

        <Typography
          sx={{
            fontSize: 26,
            fontWeight: 900,
            color: tokens.accent,
            lineHeight: 1.2,
          }}
        >
          {formatPrice(totalRemaining)}
        </Typography>

        <Divider sx={{ my: 1.5, borderColor: "rgba(255,255,255,0.16)" }} />

        <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography
              sx={{ fontSize: 11.5, color: "rgba(255,255,255,0.65)" }}
            >
              کل سفارش
            </Typography>

            <Typography sx={{ fontSize: 11.5, fontWeight: 700 }}>
              {formatPrice(grandTotal)}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography
              sx={{ fontSize: 11.5, color: "rgba(255,255,255,0.65)" }}
            >
              پرداخت شده
            </Typography>

            <Typography sx={{ fontSize: 11.5, fontWeight: 700 }}>
              {formatPrice(totalPaid)}
            </Typography>
          </Box>
        </Box>

        <Box
          sx={{
            mt: 1.5,
            minHeight: 20,
            display: "flex",
            alignItems: "center",
            gap: 0.75,
            color: canComplete ? tokens.accent : "rgba(255,255,255,0.65)",
          }}
        >
          {canComplete && <CheckCircleRoundedIcon sx={{ fontSize: 16 }} />}

          <Typography sx={{ fontSize: 11.5, fontWeight: 700 }}>
            {statusLine || "\u00A0"}
          </Typography>
        </Box>
      </Box>

      {/* Global discount */}
      <Box
        sx={{
          p: 1.5,
          bgcolor: "background.paper",
          border: `1px solid ${alpha(tokens.ink, 0.1)}`,
          borderRadius: "18px",
          boxShadow: `0 1px 2px ${alpha(tokens.ink, 0.06)}, 0 12px 26px -16px ${alpha(tokens.ink, 0.3)}`,
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
          }}
        >
          <Typography sx={{ fontSize: 13, fontWeight: 800 }}>
            تخفیف کل سفارش
          </Typography>

          <Typography
            sx={{
              fontSize: 11.5,
              fontWeight: 700,
              color:
                globalDiscountAmount > 0 ? "success.main" : "text.disabled",
            }}
          >
            {globalDiscountAmount > 0
              ? `− ${formatPrice(globalDiscountAmount)}`
              : "—"}
          </Typography>
        </Box>

        <Typography
          sx={{
            fontSize: 10.5,
            color: "text.secondary",
            mb: 1,
            mt: 0.25,
          }}
        >
          بین همه فاکتورها تقسیم می‌شود؛ پس از اولین پرداخت قفل است.
        </Typography>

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
            value={globalDiscount.type}
            disabled={hasPayments}
            onChange={(event) =>
              onGlobalDiscountChange({
                ...globalDiscount,
                type: event.target.value as DiscountType,
              })
            }
            sx={compactFieldSx}
          >
            <MenuItem value="amount">ثابت</MenuItem>
            <MenuItem value="percent">درصد</MenuItem>
          </TextField>

          <TextField
            size="small"
            type="number"
            value={globalDiscount.value === 0 ? "" : globalDiscount.value}
            disabled={hasPayments}
            placeholder={
              globalDiscount.type === "percent" ? "درصد تخفیف" : "مبلغ تخفیف"
            }
            onChange={(event) =>
              onGlobalDiscountChange({
                ...globalDiscount,
                value: clamp(
                  Number(event.target.value),
                  0,
                  globalDiscount.type === "percent" ? 100 : orderSubtotal,
                ),
              })
            }
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
                      {globalDiscount.type === "percent" ? "٪" : "تومان"}
                    </Typography>
                  </InputAdornment>
                ),
              },
              htmlInput: {
                min: 0,
                max: globalDiscount.type === "percent" ? 100 : undefined,
              },
            }}
            sx={compactFieldSx}
          />
        </Box>
      </Box>

      {/* Original order */}
      <Box
        sx={{
          bgcolor: "background.paper",
          border: `1px solid ${alpha(tokens.ink, 0.1)}`,
          borderRadius: "18px",
          overflow: "hidden",
          boxShadow: `0 1px 2px ${alpha(tokens.ink, 0.06)}, 0 12px 26px -16px ${alpha(tokens.ink, 0.3)}`,
        }}
      >
        <ButtonBase
          onClick={() => setOrderOpen((previous) => !previous)}
          aria-expanded={orderOpen}
          sx={{
            width: "100%",
            px: 1.5,
            py: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            textAlign: "right",
          }}
        >
          <Typography sx={{ fontWeight: 800, fontSize: 12.5 }}>
            سفارش اصلی
            <Box
              component="span"
              sx={{
                fontWeight: 500,
                color: "text.secondary",
                fontSize: 11,
                mr: 1,
              }}
            >
              {formatNumber(items.length)} محصول
            </Box>
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <Typography sx={{ fontSize: 11.5, fontWeight: 700 }}>
              {formatPrice(orderSubtotal)}
            </Typography>

            <ExpandMoreRoundedIcon
              sx={{
                fontSize: 20,
                transition: "transform .2s ease",
                transform: orderOpen ? "rotate(180deg)" : "none",
              }}
            />
          </Box>
        </ButtonBase>

        <Collapse in={orderOpen}>
          <Box sx={{ px: 1.5, pb: 1, maxHeight: 150, overflowY: "auto" }}>
            {items.map((item) => (
              <Box
                key={item.foodId}
                sx={{
                  display: "grid",
                  gridTemplateColumns: "minmax(0, 1fr) auto auto",
                  gap: 1,
                  alignItems: "center",
                  py: 0.5,
                  borderTop: `1px solid ${alpha(tokens.ink, 0.1)}`,
                }}
              >
                <Typography noWrap sx={{ fontSize: 11, fontWeight: 600 }}>
                  {item.name}
                </Typography>

                <Typography sx={{ fontSize: 10.5, color: "text.secondary" }}>
                  × {formatNumber(item.quantity)}
                </Typography>

                <Typography
                  sx={{
                    fontSize: 10.5,
                    fontWeight: 700,
                    textAlign: "left",
                  }}
                >
                  {formatNumber(item.unitPrice * item.quantity)}
                </Typography>
              </Box>
            ))}
          </Box>
        </Collapse>
      </Box>
    </Box>
  );
};

export default SettlementSummary;
