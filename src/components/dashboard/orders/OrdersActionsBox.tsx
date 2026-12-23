import {
  Box,
  Stack,
  Grow,
  TextField,
  InputAdornment,
  Typography,
  ButtonBase,
  Tooltip,
  IconButton,
  Button,
} from "@mui/material";
import { tokens, focusRing, calm, formatPrice } from "../../../ui/tokens";
import DiscountTypeSwitch from "./DiscountTypeSwitch";
import type { OrderDiscount } from "../../../types/orders";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import ExpandLessRoundedIcon from "@mui/icons-material/ExpandLessRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";

interface Props {
  discountOpen: boolean;
  discount: OrderDiscount;
  onDiscountChange: (discount: OrderDiscount) => void;
  setDiscountOpen: (value: React.SetStateAction<boolean>) => void;
  step: 1 | 1000;
  stepDiscount: (direction: 1 | -1) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  stepperButton: any;
  hasDiscount: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  glassChip: any;
  discountLabel: string;
  discountAmount: number;
  animatedTotal: number;
  canSubmit: boolean;
  onSubmit: (() => void) | undefined;
}

const OrdersActionsBox = ({
  discount,
  discountOpen,
  onDiscountChange,
  setDiscountOpen,
  step,
  hasDiscount,
  glassChip,
  discountLabel,
  animatedTotal,
  canSubmit,
  onSubmit,
}: Props) => {
  return (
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
        sx={{
          alignItems: "center",
          gap: 1.5,
          py: 1.25,
          flexWrap: "wrap",
        }}
      >
        {/* Discount Controls */}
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
                bgcolor: "rgba(16,44,40,0.55)",
                backdropFilter: "blur(8px) saturate(120%)",
                WebkitBackdropFilter: "blur(6px) saturate(120%)",
                border: "1px solid rgba(255,255,255,0.35)",
                boxShadow: [
                  "inset 0 1px 0 rgba(255,255,255,0.55)",
                  "inset 0 -1px 0 rgba(255,255,255,0.08)",
                  "0 16px 36px rgba(8,28,25,0.35)",
                ].join(", "),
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
                      </InputAdornment>
                    ),
                  },
                }}
                sx={{
                  width: discount.type === "percent" ? 126 : 166,
                  transition: "width 200ms ease",
                  "& input[type=number]": {
                    MozAppearance: "textfield",
                  },
                  "& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button":
                    {
                      WebkitAppearance: "none",
                      margin: 0,
                    },
                  "& .MuiOutlinedInput-root": {
                    height: 36,
                    borderRadius: "999px",
                    color: "common.white",
                    fontWeight: 700,
                    bgcolor: "rgba(255,255,255,0.14)",
                    paddingInlineEnd: "8px",
                    "& fieldset": {
                      borderColor: "rgba(255,255,255,0.28)",
                    },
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
                    onClick={() => onDiscountChange({ ...discount, value: 0 })}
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

        {/* Total and Submit */}
        {/* Total and Submit */}
        <Stack
          direction="row"
          sx={{
            flex: 1,
            minWidth: 0,
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "nowrap",
            gap: 2,
            py: 1.25,
          }}
        >
          {/* Total */}
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
            }}
          >
            <Typography
              sx={{
                fontSize: 12.5,
                color: "rgba(255,255,255,0.72)",
                height: 20,
              }}
            >
              مبلغ نهایی
            </Typography>

            <Typography
              sx={{
                fontSize: 22,
                fontWeight: 900,
                lineHeight: 1.25,
                whiteSpace: "nowrap",
                fontVariantNumeric: "tabular-nums",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
              title={formatPrice(animatedTotal)}
            >
              {formatPrice(animatedTotal)}
            </Typography>
          </Box>

          {/* Submit */}
          <Button
            disabled={!canSubmit}
            onClick={onSubmit}
            sx={{
              flexShrink: 0,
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
  );
};

export default OrdersActionsBox;
