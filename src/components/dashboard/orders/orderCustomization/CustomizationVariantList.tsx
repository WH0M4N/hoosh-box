import {
  Box,
  ButtonBase,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import type { OrderItemCustomization } from "../../../../shared/types/Category";
import { tokens, focusRing, fa, thinScroll } from "../../../../ui/tokens";

export interface CustomizationVariant {
  key: number;
  quantity: number;
  customization: OrderItemCustomization;
}

interface Props {
  variants: CustomizationVariant[];
  activeKey: number;
  quantity: number;
  baseQuantity: number;
  split: boolean;
  describe: (customization: OrderItemCustomization) => string;
  isComplete: (customization: OrderItemCustomization) => boolean;
  onSelect: (key: number) => void;
  onAdd: () => void;
  onRemove: (key: number) => void;
}

const titleSx = {
  fontSize: 13,
  fontWeight: 800,
  color: tokens.text,
};

const hintSx = {
  fontSize: 11.5,
  color: tokens.textMuted,
};

const CustomizationVariantList = ({
  variants,
  activeKey,
  quantity,
  baseQuantity,
  split,
  describe,
  isComplete,
  onSelect,
  onAdd,
  onRemove,
}: Props) => (
  <Stack
    sx={{
      width: { md: 250 },
      flexShrink: 0,
      minHeight: 0,
      height: { md: "100%" },
      gap: 1,
      p: 2,
      overflow: "hidden",
      borderInlineEnd: { md: `1px solid ${tokens.border}` },
      bgcolor: tokens.canvas,
    }}
  >
    {/* Fixed header */}
    <Stack
      direction="row"
      sx={{
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <Typography sx={titleSx}>ترکیب‌های سفارش</Typography>

      <Tooltip title="افزودن یک ترکیب متفاوت" arrow>
        <span>
          <IconButton
            size="small"
            aria-label="افزودن ترکیب متفاوت"
            disabled={baseQuantity <= 1}
            onClick={onAdd}
            sx={{
              width: 32,
              height: 32,
              border: `1px solid ${tokens.border}`,
              borderRadius: "9px",
              color: tokens.brand,
              bgcolor: tokens.surface,
              "&:hover": {
                bgcolor: tokens.brandSoft,
                borderColor: tokens.brand,
              },
              ...focusRing,
            }}
          >
            <AddRoundedIcon sx={{ fontSize: 19 }} />
          </IconButton>
        </span>
      </Tooltip>
    </Stack>

    {/* Independently scrollable variants */}
    <Box
      sx={{
        flex: 1,
        minHeight: 0,
        overflowY: "auto",
        overflowX: "hidden",
        ...thinScroll("#AAB9B5"),
      }}
    >
      <Stack sx={{ gap: 1 }}>
        {variants.map((variant) => {
          const selected = variant.key === activeKey;
          const complete = isComplete(variant.customization);

          return (
            <Box
              key={variant.key}
              sx={{
                display: "flex",
                height: 54,
                minHeight: 54,
                flexShrink: 0,
                borderRadius: "9px",
                border: `1px solid ${selected ? tokens.brand : tokens.border}`,
                bgcolor: selected ? tokens.brandSoft : tokens.surface,
                overflow: "hidden",
              }}
            >
              <ButtonBase
                aria-pressed={selected}
                onClick={() => onSelect(variant.key)}
                sx={{
                  flex: 1,
                  minWidth: 0,
                  display: "flex",
                  justifyContent: "flex-start",
                  alignItems: "center",
                  textAlign: "start",
                  px: 1.25,
                  py: 0.75,
                  gap: 1,
                  ...focusRing,
                }}
              >
                <Stack
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    gap: 0.25,
                  }}
                >
                  <Typography
                    sx={{
                      ...titleSx,
                      fontSize: 12,
                      lineHeight: 1.5,
                    }}
                  >
                    {split
                      ? `${fa(variant.quantity)} عدد`
                      : `هر ${fa(quantity)} عدد`}
                  </Typography>

                  <Typography
                    sx={{
                      ...hintSx,
                      fontSize: 10.5,
                      lineHeight: 1.4,
                      color: complete ? tokens.textMuted : tokens.busy,
                    }}
                    noWrap
                    title={describe(variant.customization)}
                  >
                    {complete
                      ? describe(variant.customization)
                      : "انتخاب الزامی انجام نشده"}
                  </Typography>
                </Stack>
              </ButtonBase>

              {variant.key !== 0 && selected && (
                <Box
                  sx={{
                    width: 34,
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderInlineStart: `1px solid ${tokens.border}`,
                  }}
                >
                  <Tooltip title="حذف این ترکیب" arrow>
                    <IconButton
                      size="small"
                      aria-label="حذف این ترکیب"
                      onClick={() => onRemove(variant.key)}
                      sx={{
                        width: 28,
                        height: 28,
                        color: tokens.textMuted,
                        "&:hover": {
                          color: tokens.busy,
                          bgcolor: tokens.busySoft,
                        },
                        ...focusRing,
                      }}
                    >
                      <DeleteOutlineRoundedIcon sx={{ fontSize: 17 }} />
                    </IconButton>
                  </Tooltip>
                </Box>
              )}
            </Box>
          );
        })}
      </Stack>
    </Box>
  </Stack>
);

export default CustomizationVariantList;
