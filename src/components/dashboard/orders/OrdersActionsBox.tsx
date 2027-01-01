import type { ReactNode } from "react";
import {
  Box,
  Button,
  Divider,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { tokens, focusRing, calm, formatPrice } from "../../../ui/tokens";
import type { OrderDiscount } from "../../../types/orders";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import SafetyDividerIcon from "@mui/icons-material/SafetyDivider";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import DiscountTypeSwitch from "./DiscountTypeSwitch";

interface Props {
  tableTitle: ReactNode;
  tax: number;
  subtotal: number;
  discount: OrderDiscount;
  discountAmount: number;
  animatedTotal: number;
  canSubmit: boolean;
  onDiscountChange: (discount: OrderDiscount) => void;
  onSubmit?: () => void;
  onOpenPayment: () => void;
  onOpenSplit: () => void;
  onPrint?: () => void;
}

/** Accepts Persian, Arabic and Latin digits; drops separators. */
const parseDigits = (text: string) =>
  Number(
    text
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/\D/g, ""),
  );

const secondarySx = {
  flex: 1,
  minWidth: 0,
  px: 0.5,
  minHeight: 38,
  borderRadius: "10px",
  fontSize: 11.5,
  fontWeight: 800,
  color: tokens.textMuted,
  border: `1px solid ${tokens.border}`,
  "&:hover": { bgcolor: tokens.brandSoft, color: tokens.brand },
  "& .MuiButton-startIcon": { ml: 0.5, mr: 0 },
  ...focusRing,
  ...calm,
};

const OrdersActionsBox = ({
  tableTitle,
  tax,
  subtotal,
  discount,
  discountAmount,
  animatedTotal,
  canSubmit,
  onDiscountChange,
  onSubmit,
  onOpenPayment,
  onOpenSplit,
  onPrint,
}: Props) => {
  const handleDiscountValueChange = (rawValue: string) => {
    const value = parseDigits(rawValue);

    onDiscountChange({
      ...discount,
      value: discount.type === "percent" ? Math.min(100, value) : value,
    });
  };

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        p: 1.5,
        gap: 1,
        borderRadius: "22px",
        bgcolor: tokens.surface,
        border: `1px solid ${tokens.border}`,
        boxShadow: "0 3px 14px rgba(20,48,45,0.045)",
        overflow: "hidden",
      }}
    >
      {/* Details: only this part scrolls when the screen is short */}
      <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
        {tableTitle}

        <Divider sx={{ borderColor: tokens.border, my: 0.75 }} />

        <Stack direction="row" sx={{ justifyContent: "space-between", mb: 1 }}>
          <Typography sx={{ fontSize: 12.5, color: tokens.textMuted }}>
            جمع جزء
          </Typography>
          <Typography
            sx={{ fontSize: 13, fontWeight: 700, color: tokens.text }}
          >
            {formatPrice(subtotal)}
          </Typography>
        </Stack>

        <Stack direction="row" sx={{ justifyContent: "space-between", mb: 1 }}>
          <Typography sx={{ fontSize: 12.5, color: tokens.textMuted }}>
            مالیات
          </Typography>
          <Typography
            sx={{ fontSize: 13, fontWeight: 700, color: tokens.text }}
          >
            {formatPrice(tax)}
          </Typography>
        </Stack>

        <Stack
          direction="row"
          sx={{ alignItems: "center", gap: 0.75, mb: 0.75 }}
        >
          <LocalOfferOutlinedIcon sx={{ fontSize: 17, color: tokens.brand }} />
          <Typography
            sx={{ fontSize: 12.5, fontWeight: 800, color: tokens.text }}
          >
            تخفیف فاکتور
          </Typography>
        </Stack>

        <Stack direction="row" sx={{ gap: 0.75, alignItems: "stretch" }}>
          <DiscountTypeSwitch
            value={discount.type}
            onChange={(type) => onDiscountChange({ type, value: 0 })}
          />

          <TextField
            fullWidth
            size="small"
            value={discount.value ? discount.value.toLocaleString("fa-IR") : ""}
            onChange={(event) => handleDiscountValueChange(event.target.value)}
            placeholder="۰"
            slotProps={{
              htmlInput: { inputMode: "numeric", "aria-label": "مقدار تخفیف" },
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <Typography sx={{ fontSize: 11, color: tokens.textMuted }}>
                      {discount.type === "percent" ? "٪" : "تومان"}
                    </Typography>
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              minWidth: 0,
              "& .MuiOutlinedInput-root": {
                minHeight: 40,
                borderRadius: "10px",
                bgcolor: "#F9FAF9",
                fontSize: 12.5,
              },
            }}
          />
        </Stack>

        {discountAmount > 0 && (
          <Stack
            direction="row"
            sx={{ justifyContent: "space-between", mt: 0.75 }}
          >
            <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>
              میزان تخفیف
            </Typography>
            <Typography
              sx={{ fontSize: 12, fontWeight: 800, color: tokens.busy }}
            >
              − {formatPrice(discountAmount)}
            </Typography>
          </Stack>
        )}
      </Box>

      {/* Total and actions: always visible */}
      <Box
        sx={{
          flexShrink: 0,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          px: 1.5,
          py: 0.5,
          borderRadius: "13px",
          bgcolor: "#F1F6F4",
        }}
      >
        <Typography
          sx={{ fontSize: 11.5, fontWeight: 700, color: tokens.textMuted }}
        >
          مبلغ نهایی
        </Typography>
        <Typography
          sx={{
            fontSize: 20,
            fontWeight: 900,
            color: tokens.brand,
            whiteSpace: "nowrap",
          }}
        >
          {formatPrice(animatedTotal)}
        </Typography>
      </Box>

      <Button
        fullWidth
        variant="contained"
        disabled={!canSubmit}
        startIcon={<PaymentsOutlinedIcon />}
        onClick={onOpenPayment}
        sx={{
          flexShrink: 0,
          minHeight: 44,
          borderRadius: "13px",
          fontSize: 13,
          fontWeight: 900,
          background: `linear-gradient(135deg, ${tokens.brand} 0%, ${tokens.ink} 100%)`,
          "&.Mui-disabled": {
            color: "rgba(255,255,255,0.65)",
            background: "#AABBB6",
          },
          "& .MuiButton-startIcon": { ml: 0.75, mr: 0 },
          ...focusRing,
          ...calm,
        }}
      >
        تسویه حساب
      </Button>

      <Stack direction="row" sx={{ flexShrink: 0, gap: 0.75 }}>
        <Button
          disabled={!canSubmit}
          onClick={onSubmit}
          sx={{
            ...secondarySx,
            color: "#3D3020",
            bgcolor: tokens.accent,
            borderColor: tokens.accent,
            "&:hover": { bgcolor: "#E6BC72" },
            "&.Mui-disabled": {
              color: "rgba(61,48,32,0.4)",
              bgcolor: "#E8E2D6",
              borderColor: "#E8E2D6",
            },
          }}
        >
          ثبت سفارش
        </Button>
        <Button
          disabled={!canSubmit}
          startIcon={<SafetyDividerIcon />}
          onClick={onOpenSplit}
          sx={secondarySx}
        >
          تفکیک
        </Button>
        <Button
          disabled={!canSubmit}
          startIcon={<PrintOutlinedIcon />}
          onClick={onPrint}
          sx={secondarySx}
        >
          چاپ
        </Button>
      </Stack>
    </Box>
  );
};

export default OrdersActionsBox;
