import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import type {
  Food,
  OrderItemCustomization,
} from "../../../shared/types/Category";
import { fa } from "../../../ui/tokens";

interface Props {
  open: boolean;
  food: Food | null;
  quantity: number;
  value: OrderItemCustomization | null;
  onClose: () => void;

  /**
   * applyToQuantity determines how many units of this line
   * should receive the new customization.
   */
  onSave: (
    customization: OrderItemCustomization,
    applyToQuantity: number,
  ) => void;
}

const ItemCustomizationDialog = ({
  open,
  food,
  quantity,
  value,
  onClose,
  onSave,
}: Props) => {
  const [removedIngredients, setRemovedIngredients] = useState<string[]>([]);
  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, string>
  >({});
  const [applyQuantity, setApplyQuantity] = useState(quantity);

  const recipe = food?.recipe;

  const removableIngredients = useMemo(
    () => recipe?.ingredients.filter((item) => item.removable) ?? [],
    [recipe],
  );

  const modifierGroups = recipe?.modifierGroups ?? [];

  useEffect(() => {
    if (!open || !food) return;

    setRemovedIngredients(value?.removedIngredientIds ?? []);

    const defaults = Object.fromEntries(
      modifierGroups.map((group) => [
        group.id,
        value?.selectedOptions[group.id] ?? group.defaultOptionId ?? "",
      ]),
    );

    setSelectedOptions(defaults);
    setApplyQuantity(quantity);
  }, [open, food?.id, value, quantity]);

  const priceDelta = modifierGroups.reduce((total, group) => {
    const selectedId = selectedOptions[group.id];

    const option = group.options.find((item) => item.id === selectedId);

    return total + (option?.priceDelta ?? 0);
  }, 0);

  const hasValidSelection = modifierGroups.every((group) => {
    if (!group.required) return true;

    return group.options.some(
      (option) => option.id === selectedOptions[group.id],
    );
  });

  const toggleIngredient = (ingredientId: string) => {
    setRemovedIngredients((current) =>
      current.includes(ingredientId)
        ? current.filter((id) => id !== ingredientId)
        : [...current, ingredientId],
    );
  };

  const handleSave = () => {
    if (!food || !hasValidSelection) return;

    onSave(
      {
        removedIngredientIds: removedIngredients,
        selectedOptions,
      },
      applyQuantity,
    );
  };

  if (!food) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: {
          sx: {
            direction: "rtl",
            borderRadius: "20px",
            overflow: "hidden",
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          pb: 1,
          fontSize: 18,
          fontWeight: 800,
        }}
      >
        سفارشی‌سازی {food.name}
        <Typography
          component="div"
          sx={{
            mt: 0.5,
            fontSize: 12,
            color: "text.secondary",
            fontWeight: 400,
          }}
        >
          تغییرات فقط برای همین سفارش اعمال می‌شوند.
        </Typography>
      </DialogTitle>

      <DialogContent dividers sx={{ py: 2.5 }}>
        <Stack spacing={3}>
          {removableIngredients.length > 0 && (
            <Box>
              <Typography
                sx={{
                  mb: 1.5,
                  fontSize: 14,
                  fontWeight: 800,
                }}
              >
                حذف مواد اولیه
              </Typography>

              <Typography
                sx={{
                  mb: 1,
                  fontSize: 12,
                  color: "text.secondary",
                }}
              >
                موادی را که نباید در این سفارش استفاده شوند انتخاب کنید.
              </Typography>

              <Stack
                spacing={0.5}
                sx={{
                  p: 1.25,
                  borderRadius: "12px",
                  bgcolor: "action.hover",
                }}
              >
                {removableIngredients.map((ingredient) => {
                  const checked = removedIngredients.includes(ingredient.id);

                  return (
                    <FormControlLabel
                      key={ingredient.id}
                      control={
                        <Checkbox
                          checked={checked}
                          onChange={() => toggleIngredient(ingredient.id)}
                          size="small"
                        />
                      }
                      label={
                        <Typography
                          sx={{
                            fontSize: 13,
                            fontWeight: checked ? 700 : 500,
                          }}
                        >
                          بدون {ingredient.name}
                        </Typography>
                      }
                      sx={{
                        m: 0,
                        minHeight: 40,
                        justifyContent: "space-between",
                        flexDirection: "row-reverse",
                      }}
                    />
                  );
                })}
              </Stack>
            </Box>
          )}

          {removableIngredients.length > 0 && modifierGroups.length > 0 && (
            <Divider />
          )}

          {modifierGroups.map((group) => (
            <Box key={group.id}>
              <Typography
                sx={{
                  mb: 0.75,
                  fontSize: 14,
                  fontWeight: 800,
                }}
              >
                {group.name}
                {group.required && (
                  <Typography
                    component="span"
                    sx={{
                      mr: 0.75,
                      fontSize: 11,
                      color: "error.main",
                    }}
                  >
                    ضروری
                  </Typography>
                )}
              </Typography>

              <RadioGroup
                value={selectedOptions[group.id] ?? ""}
                onChange={(event) =>
                  setSelectedOptions((current) => ({
                    ...current,
                    [group.id]: event.target.value,
                  }))
                }
              >
                {group.options.map((option) => (
                  <FormControlLabel
                    key={option.id}
                    value={option.id}
                    control={<Radio size="small" />}
                    label={
                      <Stack
                        direction="row"
                        sx={{
                          width: "100%",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <Typography sx={{ fontSize: 13 }}>
                          {option.name}
                        </Typography>

                        {Boolean(option.priceDelta) && (
                          <Typography
                            sx={{
                              fontSize: 12,
                              color:
                                option.priceDelta! > 0
                                  ? "success.main"
                                  : "error.main",
                              fontWeight: 700,
                            }}
                          >
                            {option.priceDelta! > 0 ? "+" : ""}
                            {fa(option.priceDelta!)} تومان
                          </Typography>
                        )}
                      </Stack>
                    }
                    sx={{
                      mx: 0,
                      minHeight: 42,
                      px: 1,
                      borderRadius: "9px",
                      "&:hover": {
                        bgcolor: "action.hover",
                      },
                    }}
                  />
                ))}
              </RadioGroup>
            </Box>
          ))}

          {quantity > 1 && <Divider />}

          {quantity > 1 && (
            <Box>
              <Typography
                sx={{
                  mb: 1,
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                اعمال تغییرات روی
              </Typography>

              <FormControl fullWidth size="small">
                <InputLabel id="apply-quantity-label">تعداد</InputLabel>

                <Select
                  labelId="apply-quantity-label"
                  value={applyQuantity}
                  label="تعداد"
                  onChange={(event) =>
                    setApplyQuantity(Number(event.target.value))
                  }
                >
                  {Array.from(
                    { length: quantity },
                    (_, index) => index + 1,
                  ).map((count) => (
                    <MenuItem key={count} value={count}>
                      {count === quantity
                        ? `تمام ${fa(count)} عدد`
                        : `${fa(count)} عدد`}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Typography
                sx={{
                  mt: 0.75,
                  fontSize: 11,
                  color: "text.secondary",
                }}
              >
                در صورت انتخاب تعداد کمتر، سفارش به دو ردیف جداگانه تقسیم
                می‌شود.
              </Typography>
            </Box>
          )}

          {priceDelta !== 0 && (
            <Box
              sx={{
                p: 1.5,
                borderRadius: "10px",
                bgcolor: "action.hover",
              }}
            >
              <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
                تغییر قیمت فروش هر عدد
              </Typography>

              <Typography
                sx={{
                  mt: 0.5,
                  fontSize: 14,
                  fontWeight: 800,
                  color: priceDelta > 0 ? "success.main" : "error.main",
                }}
              >
                {priceDelta > 0 ? "+" : ""}
                {fa(priceDelta)} تومان
              </Typography>
            </Box>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 2.5, py: 2, gap: 1 }}>
        <Button onClick={onClose} color="inherit" sx={{ fontWeight: 700 }}>
          انصراف
        </Button>

        <Button
          onClick={handleSave}
          variant="contained"
          disabled={!hasValidSelection}
          sx={{
            minWidth: 120,
            borderRadius: "10px",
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
