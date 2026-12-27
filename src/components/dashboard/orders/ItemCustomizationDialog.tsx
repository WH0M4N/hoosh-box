import { useState } from "react";
import {
  Box,
  Button,
  ButtonBase,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import type {
  Food,
  OrderItemCustomization,
} from "../../../shared/types/Category";
import { fa, focusRing, formatPrice, tokens } from "../../../ui/tokens";
import {
  createDefaultCustomization,
  getCustomizationSummary,
  getUnitPrice,
} from "../../../utils/foodCustomization";
import type { CustomizationPortion } from "../../../utils/orderLines";

interface Props {
  food: Food;
  quantity: number;
  value: OrderItemCustomization;
  onClose: () => void;
  onSave: (portions: CustomizationPortion[]) => void;
}

interface Variant {
  key: number;
  quantity: number;
  customization: OrderItemCustomization;
}

const headingSx = { fontSize: 13.5, fontWeight: 800, color: tokens.text };

const choiceSx = (active: boolean, color: string, soft: string) => ({
  gap: 0.75,
  minHeight: 46,
  px: 1.75,
  borderRadius: "12px",
  border: `1.5px solid ${active ? color : tokens.border}`,
  bgcolor: active ? soft : tokens.surface,
  color: active ? color : tokens.text,
  fontSize: 13,
  fontWeight: 700,
  ...focusRing,
});

const stepSx = {
  width: 36,
  height: 36,
  border: `1px solid ${tokens.border}`,
  bgcolor: tokens.surface,
  ...focusRing,
};

/** Mount it only while open, so every opening starts from the row's state. */
const ItemCustomizationDialog = ({
  food,
  quantity,
  value,
  onClose,
  onSave,
}: Props) => {
  const groups = food?.recipe?.modifierGroups ?? [];
  const removable =
    food.recipe?.ingredients.filter((item) => item.removable) ?? [];

  // Variant 0 is "the rest": its count is whatever the others have not taken.
  const [base, setBase] = useState<OrderItemCustomization>(() => ({
    removedIngredientIds: value.removedIngredientIds,
    selectedOptions: {
      ...createDefaultCustomization(food).selectedOptions,
      ...value.selectedOptions,
    },
  }));
  const [extras, setExtras] = useState<Variant[]>([]);
  const [activeKey, setActiveKey] = useState(0);
  const [nextKey, setNextKey] = useState(1);

  const baseQuantity =
    quantity - extras.reduce((total, item) => total + item.quantity, 0);
  const variants: Variant[] = [
    { key: 0, quantity: baseQuantity, customization: base },
    ...extras,
  ];
  const active = variants.find((item) => item.key === activeKey) ?? variants[0];

  const update = (customization: OrderItemCustomization) => {
    if (active.key === 0) setBase(customization);
    else
      setExtras((list) =>
        list.map((item) =>
          item.key === active.key ? { ...item, customization } : item,
        ),
      );
  };

  const changeCount = (key: number, step: number) => {
    setActiveKey(key);
    setExtras((list) =>
      list.map((item) =>
        item.key === key ? { ...item, quantity: item.quantity + step } : item,
      ),
    );
  };

  const addVariant = () => {
    setExtras((list) => [
      ...list,
      { key: nextKey, quantity: 1, customization: base },
    ]);
    setActiveKey(nextKey);
    setNextKey(nextKey + 1);
  };

  const removeVariant = (key: number) => {
    setExtras((list) => list.filter((item) => item.key !== key));
    setActiveKey(0);
  };

  const used = variants.filter((item) => item.quantity > 0);
  const isValid = used.every((variant) =>
    groups.every(
      (group) =>
        !group.required ||
        group.options.some(
          (o) => o.id === variant.customization.selectedOptions[group.id],
        ),
    ),
  );
  const total = used.reduce(
    (sum, v) => sum + v.quantity * getUnitPrice(food, v.customization),
    0,
  );

  const describe = (customization: OrderItemCustomization) =>
    getCustomizationSummary(food, customization).join("، ") || "معمولی";

  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: { sx: { direction: "rtl", borderRadius: "20px" } },
      }}
    >
      <DialogTitle sx={{ fontSize: 18, fontWeight: 900, color: tokens.text }}>
        {food.name}، {fa(quantity)} عدد
      </DialogTitle>

      <DialogContent dividers>
        <Stack sx={{ gap: 2.5 }}>
          {quantity > 1 && (
            <Stack sx={{ gap: 1 }}>
              {variants.map((variant) => {
                const selected = variant.key === active.key;
                return (
                  <Stack
                    key={variant.key}
                    direction="row"
                    sx={{
                      alignItems: "center",
                      gap: 1,
                      p: 1,
                      borderRadius: "12px",
                      border: `2px solid ${selected ? tokens.brand : tokens.border}`,
                      bgcolor: selected ? tokens.brandSoft : tokens.surface,
                    }}
                  >
                    <ButtonBase
                      aria-pressed={selected}
                      onClick={() => setActiveKey(variant.key)}
                      sx={{
                        flex: 1,
                        minWidth: 0,
                        minHeight: 36,
                        justifyContent: "flex-start",
                        textAlign: "start",
                        fontSize: 13,
                        fontWeight: 800,
                        color: tokens.text,
                        ...focusRing,
                      }}
                    >
                      {describe(variant.customization)}
                    </ButtonBase>

                    {variant.key !== 0 && (
                      <IconButton
                        aria-label="افزایش تعداد"
                        disabled={baseQuantity === 0}
                        onClick={() => changeCount(variant.key, 1)}
                        sx={stepSx}
                      >
                        <AddRoundedIcon fontSize="small" />
                      </IconButton>
                    )}

                    <Typography
                      sx={{
                        minWidth: 28,
                        textAlign: "center",
                        fontSize: 16,
                        fontWeight: 900,
                      }}
                    >
                      {fa(variant.quantity)}
                    </Typography>

                    {variant.key !== 0 && (
                      <>
                        <IconButton
                          aria-label="کاهش تعداد"
                          disabled={variant.quantity <= 1}
                          onClick={() => changeCount(variant.key, -1)}
                          sx={stepSx}
                        >
                          <RemoveRoundedIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          aria-label="حذف این ترکیب"
                          onClick={() => removeVariant(variant.key)}
                          sx={stepSx}
                        >
                          <DeleteOutlinedIcon fontSize="small" />
                        </IconButton>
                      </>
                    )}
                  </Stack>
                );
              })}

              <Button
                variant="outlined"
                disabled={baseQuantity === 0}
                onClick={addVariant}
                sx={{ minHeight: 44, borderRadius: "12px", fontWeight: 800 }}
              >
                افزودن ترکیب متفاوت
              </Button>
            </Stack>
          )}

          {groups.map((group) => (
            <Box key={group.id}>
              <Typography sx={{ ...headingSx, mb: 1 }}>{group.name}</Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                {group.options.map((option) => {
                  const selected =
                    active.customization.selectedOptions[group.id] ===
                    option.id;
                  return (
                    <ButtonBase
                      key={option.id}
                      aria-pressed={selected}
                      onClick={() =>
                        update({
                          ...active.customization,
                          selectedOptions: {
                            ...active.customization.selectedOptions,
                            [group.id]: option.id,
                          },
                        })
                      }
                      sx={choiceSx(selected, tokens.brand, tokens.brandSoft)}
                    >
                      {selected && <CheckRoundedIcon fontSize="small" />}
                      {option.name}
                      {!!option.priceDelta && (
                        <span>
                          ({option.priceDelta > 0 ? "+" : "−"}
                          {formatPrice(Math.abs(option.priceDelta))})
                        </span>
                      )}
                    </ButtonBase>
                  );
                })}
              </Box>
            </Box>
          ))}

          {removable.length > 0 && (
            <Box>
              <Typography sx={headingSx}>مواد داخل غذا</Typography>
              <Typography sx={{ fontSize: 12, color: tokens.textMuted, mb: 1 }}>
                برای حذف، روی هر مورد بزنید.
              </Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                {removable.map((ingredient) => {
                  const removed =
                    active.customization.removedIngredientIds.includes(
                      ingredient.id,
                    );
                  return (
                    <ButtonBase
                      key={ingredient.id}
                      aria-pressed={removed}
                      onClick={() =>
                        update({
                          ...active.customization,
                          removedIngredientIds: removed
                            ? active.customization.removedIngredientIds.filter(
                                (id) => id !== ingredient.id,
                              )
                            : [
                                ...active.customization.removedIngredientIds,
                                ingredient.id,
                              ],
                        })
                      }
                      sx={choiceSx(removed, tokens.busy, tokens.busySoft)}
                    >
                      {removed && <CloseRoundedIcon fontSize="small" />}
                      {removed ? `بدون ${ingredient.name}` : ingredient.name}
                    </ButtonBase>
                  );
                })}
              </Box>
            </Box>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Typography sx={{ ...headingSx, marginInlineEnd: "auto" }}>
          جمع: {formatPrice(total)}
        </Typography>
        <Button onClick={onClose} color="inherit" sx={{ fontWeight: 700 }}>
          انصراف
        </Button>
        <Button
          variant="contained"
          disabled={!isValid}
          onClick={() =>
            onSave(
              used.map((v) => ({
                quantity: v.quantity,
                customization: v.customization,
                unitPrice: getUnitPrice(food, v.customization),
              })),
            )
          }
          sx={{
            minWidth: 120,
            minHeight: 44,
            borderRadius: "12px",
            fontWeight: 800,
          }}
        >
          ثبت تغییرات
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ItemCustomizationDialog;
