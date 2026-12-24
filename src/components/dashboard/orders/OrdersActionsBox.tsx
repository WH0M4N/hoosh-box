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

const OrdersActionsBox = ({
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
  const step = discount.type === "percent" ? 1 : 1000;

  const handleDiscountValueChange = (rawValue: string) => {
    if (rawValue === "") {
      onDiscountChange({
        ...discount,
        value: 0,
      });
      return;
    }

    const value = Math.max(0, Number(rawValue) || 0);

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
        p: 2,
        borderRadius: "22px",
        bgcolor: tokens.surface,
        border: `1px solid ${tokens.border}`,
        boxShadow: "0 3px 14px rgba(20,48,45,0.045)",
        overflowY: "auto",
      }}
    >
      {/* Header */}
      <Stack
        direction="row"
        sx={{
          alignItems: "center",
          justifyContent: "space-between",
          mb: 1,
        }}
      >
        <Box>
          <Typography
            sx={{
              fontSize: 15,
              fontWeight: 900,
              color: tokens.text,
            }}
          >
            خلاصه سفارش
          </Typography>
        </Box>
      </Stack>

      <Divider sx={{ borderColor: tokens.border, mb: 1 }} />

      {/* Financial breakdown */}
      <Stack sx={{ gap: 1.5 }}>
        <Stack
          direction="row"
          sx={{
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Typography sx={{ fontSize: 12.5, color: tokens.textMuted }}>
            جمع جزء
          </Typography>

          <Typography
            sx={{
              fontSize: 13,
              fontWeight: 700,
              color: tokens.text,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {formatPrice(subtotal)}
          </Typography>
        </Stack>

        {/* Discount */}
        <Box>
          <Stack
            direction="row"
            sx={{
              alignItems: "center",
              justifyContent: "space-between",
              mb: 1,
            }}
          >
            <Stack
              direction="row"
              sx={{
                alignItems: "center",
                gap: 0.75,
              }}
            >
              <LocalOfferOutlinedIcon
                sx={{
                  fontSize: 17,
                  color: tokens.brand,
                }}
              />

              <Typography
                sx={{
                  fontSize: 12.5,
                  fontWeight: 800,
                  color: tokens.text,
                }}
              >
                تخفیف فاکتور
              </Typography>
            </Stack>
          </Stack>

          <Stack
            direction="row"
            sx={{
              gap: 0.75,
              alignItems: "stretch",
            }}
          >
            <DiscountTypeSwitch
              value={discount.type}
              onChange={(type) =>
                onDiscountChange({
                  type,
                  value: 0,
                })
              }
            />

            <TextField
              fullWidth
              size="small"
              type="number"
              value={discount.value === 0 ? "" : discount.value}
              onChange={(event) =>
                handleDiscountValueChange(event.target.value)
              }
              placeholder="۰"
              slotProps={{
                htmlInput: {
                  min: 0,
                  max: discount.type === "percent" ? 100 : undefined,
                  step,
                  inputMode: "numeric",
                },
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <Typography
                        sx={{
                          fontSize: 11,
                          color: tokens.textMuted,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {discount.type === "percent" ? "٪" : "تومان"}
                      </Typography>
                    </InputAdornment>
                  ),
                },
              }}
              sx={{
                minWidth: 0,
                "& input[type=number]": {
                  MozAppearance: "textfield",
                },
                "& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button":
                  {
                    WebkitAppearance: "none",
                    margin: 0,
                  },
                "& .MuiOutlinedInput-root": {
                  minHeight: 40,
                  borderRadius: "10px",
                  bgcolor: "#F9FAF9",
                  fontSize: 12.5,
                  fontVariantNumeric: "tabular-nums",
                },
              }}
            />
          </Stack>

          <Stack
            direction="row"
            sx={{
              justifyContent: "space-between",
              alignItems: "center",
              mt: 1,
            }}
          >
            <Typography
              sx={{
                fontSize: 11.5,
                color: tokens.textMuted,
              }}
            >
              میزان تخفیف
            </Typography>

            <Typography
              sx={{
                fontSize: 12,
                fontWeight: 800,
                color: tokens.busy,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              − {formatPrice(discountAmount)}
            </Typography>
          </Stack>
        </Box>
      </Stack>

      <Divider sx={{ borderColor: tokens.border, my: 2 }} />

      {/* Final amount */}
      <Box
        sx={{
          p: 1.5,
          borderRadius: "13px",
          bgcolor: "#F1F6F4",
          border: "1px solid rgba(23,79,74,0.07)",
        }}
      >
        <Typography
          sx={{
            fontSize: 11.5,
            fontWeight: 700,
            color: tokens.textMuted,
          }}
        >
          مبلغ قابل پرداخت
        </Typography>

        <Typography
          title={formatPrice(animatedTotal)}
          sx={{
            mt: 0.75,
            fontSize: 23,
            fontWeight: 900,
            lineHeight: 1.5,
            color: tokens.brand,
            whiteSpace: "nowrap",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {formatPrice(animatedTotal)}
        </Typography>

        <Typography
          sx={{
            fontSize: 10.5,
            color: tokens.textMuted,
          }}
        >
          تومان
        </Typography>
      </Box>

      {/* Push actions towards the bottom */}
      <Box sx={{ flex: 1, minHeight: 16 }} />

      {/* Primary action */}
      <Button
        fullWidth
        variant="contained"
        disabled={!canSubmit}
        startIcon={<PaymentsOutlinedIcon />}
        onClick={onOpenPayment}
        sx={{
          minHeight: 47,
          borderRadius: "13px",
          fontSize: 13,
          fontWeight: 900,
          color: "#FFFFFF",
          background: `linear-gradient(135deg, ${tokens.brand} 0%, ${tokens.ink} 100%)`,
          border: "1px solid rgba(255,255,255,0.12)",
          boxShadow: "0 4px 12px rgba(23,79,74,0.20)",
          transition: "all 180ms ease",
          "&:hover": {
            background: `linear-gradient(135deg, ${tokens.brand} 0%, ${tokens.ink} 100%)`,
            boxShadow: "0 7px 17px rgba(23,79,74,0.27)",
            transform: "translateY(-2px)",
          },
          "&:active": {
            transform: "translateY(0) scale(0.985)",
            boxShadow: "0 2px 6px rgba(23,79,74,0.18)",
          },
          "&.Mui-disabled": {
            color: "rgba(255,255,255,0.65)",
            bgcolor: "#AABBB6",
            background: "#AABBB6",
            boxShadow: "none",
          },
          "& .MuiButton-startIcon": {
            ml: 0.75,
            mr: 0,
          },
          ...focusRing,
          ...calm,
        }}
      >
        تسویه حساب
      </Button>

      {/* Secondary action */}
      <Button
        fullWidth
        disabled={!canSubmit}
        onClick={onSubmit}
        sx={{
          mt: 1,
          minHeight: 44,
          borderRadius: "13px",
          fontSize: 12.5,
          fontWeight: 900,
          color: "#3D3020",
          background: `linear-gradient(135deg, ${tokens.accent} 0%, #E6BC72 100%)`,
          border: "1px solid rgba(190,139,58,0.22)",
          boxShadow: "0 3px 9px rgba(190,139,58,0.15)",
          transition: "all 180ms ease",
          "&:hover": {
            background: `linear-gradient(135deg, ${tokens.accent} 0%, #E6BC72 100%)`,
            boxShadow: "0 6px 14px rgba(190,139,58,0.22)",
            transform: "translateY(-2px)",
          },
          "&:active": {
            transform: "translateY(0) scale(0.985)",
          },
          "&.Mui-disabled": {
            color: "rgba(61,48,32,0.4)",
            bgcolor: "#E8E2D6",
            background: "#E8E2D6",
            boxShadow: "none",
          },
          ...focusRing,
          ...calm,
        }}
      >
        ثبت سفارش
      </Button>

      {/* Supporting actions */}
      <Stack
        direction="row"
        sx={{
          gap: 1,
          mt: 1,
        }}
      >
        <Button
          fullWidth
          disabled={!canSubmit}
          startIcon={<SafetyDividerIcon />}
          onClick={onOpenSplit}
          sx={{
            minHeight: 39,
            borderRadius: "11px",
            fontSize: 11.5,
            fontWeight: 800,
            color: tokens.textMuted,
            bgcolor: "transparent",
            border: `1px solid ${tokens.border}`,
            transition: "all 160ms ease",
            "&:hover": {
              bgcolor: tokens.brandSoft,
              borderColor: "rgba(23,79,74,0.25)",
              color: tokens.brand,
              transform: "translateY(-1px)",
            },
            "&:active": {
              transform: "scale(0.98)",
            },
            "&.Mui-disabled": {
              color: "rgba(0,0,0,0.25)",
              borderColor: "rgba(0,0,0,0.07)",
            },
            "& .MuiButton-startIcon": {
              ml: 0.5,
              mr: 0,
              color: tokens.brand,
            },
            ...focusRing,
            ...calm,
          }}
        >
          تفکیک
        </Button>

        <Button
          fullWidth
          // disabled={!canSubmit || !onPrint}
          startIcon={<PrintOutlinedIcon />}
          onClick={onPrint}
          sx={{
            minHeight: 38,
            borderRadius: "9px",
            fontSize: 11.5,
            fontWeight: 700,
            color: tokens.textMuted,
            bgcolor: "#F3F6F5",
            "&:hover": {
              bgcolor: "#E9EFED",
              color: tokens.brand,
            },
            "& .MuiButton-startIcon": {
              ml: 0.5,
              mr: 0,
            },
            ...focusRing,
            ...calm,
          }}
        >
          چاپ
        </Button>
      </Stack>
    </Box>
  );
};

export default OrdersActionsBox;
