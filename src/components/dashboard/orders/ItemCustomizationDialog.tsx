import { useState, type ReactNode } from "react";
import {
  Box,
  Button,
  ButtonBase,
  Checkbox,
  Dialog,
  IconButton,
  Radio,
  Stack,
  Typography,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import type {
  Food,
  OrderItemCustomization,
} from "../../../shared/types/Category";
import { fa, focusRing, formatPrice, tokens } from "../../../ui/tokens";
import {
  createDefaultCustomization,
  customizationKey,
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

const titleSx = { fontSize: 13.5, fontWeight: 800, color: tokens.text };
const hintSx = { fontSize: 12, color: tokens.textMuted };

/** A titled, bordered list. Every choice in the dialog uses this one shape. */
const Section = ({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: ReactNode;
}) => (
  <Box component="section">
    <Stack direction="row" sx={{ alignItems: "baseline", gap: 1, mb: 1 }}>
      <Typography sx={titleSx}>{title}</Typography>
      <Typography sx={hintSx}>{hint}</Typography>
    </Stack>
    <Box
      sx={{
        border: `1px solid ${tokens.border}`,
        borderRadius: "12px",
        overflow: "hidden",
        "& > * + *": { borderTop: `1px solid ${tokens.border}` },
      }}
    >
      {children}
    </Box>
  </Box>
);

/** The whole row is the hit target; the control only shows the state. */
const Row = ({
  role,
  checked,
  onClick,
  label,
  note,
  struck = false,
}: {
  role: "radio" | "checkbox";
  checked: boolean;
  onClick: () => void;
  label: string;
  note?: string;
  struck?: boolean;
}) => {
  const Control = role === "radio" ? Radio : Checkbox;
  return (
    <ButtonBase
      role={role}
      aria-checked={checked}
      onClick={onClick}
      sx={{
        width: "100%",
        minHeight: 48,
        px: 1,
        gap: 0.5,
        justifyContent: "flex-start",
        textAlign: "start",
        "&:hover": { bgcolor: tokens.brandSoft },
        ...focusRing,
      }}
    >
      <Control
        checked={checked}
        tabIndex={-1}
        disableRipple
        size="small"
        slotProps={{ input: { "aria-hidden": true } }}
        sx={{ "&.Mui-checked": { color: tokens.brand } }}
      />
      <Typography
        sx={{
          flex: 1,
          fontSize: 13,
          fontWeight: 600,
          color: struck ? tokens.textMuted : tokens.text,
          textDecoration: struck ? "line-through" : "none",
        }}
      >
        {label}
      </Typography>
      {note && <Typography sx={{ ...hintSx, px: 1 }}>{note}</Typography>}
    </ButtonBase>
  );
};

/** Mount it only while open, so every opening starts from the row's state. */
const ItemCustomizationDialog = ({
  food,
  quantity,
  value,
  onClose,
  onSave,
}: Props) => {
  const groups = food.recipe?.modifierGroups ?? [];
  const removable =
    food.recipe?.ingredients.filter((item) => item.removable) ?? [];
  const defaults = createDefaultCustomization(food);

  // Variant 0 is "the rest": whatever the other variants have not taken.
  const [base, setBase] = useState<OrderItemCustomization>(() => ({
    removedIngredientIds: value.removedIngredientIds,
    selectedOptions: {
      ...defaults.selectedOptions,
      ...value.selectedOptions,
    },
  }));
  const [extras, setExtras] = useState<Variant[]>([]);
  const [activeKey, setActiveKey] = useState(0);
  const [nextKey, setNextKey] = useState(1);
  const [dirty, setDirty] = useState(false);

  const baseQuantity =
    quantity - extras.reduce((sum, v) => sum + v.quantity, 0);
  const variants: Variant[] = [
    { key: 0, quantity: baseQuantity, customization: base },
    ...extras,
  ];
  const active = variants.find((v) => v.key === activeKey) ?? variants[0];
  const split = extras.length > 0;

  const update = (customization: OrderItemCustomization) => {
    setDirty(true);
    if (active.key === 0) setBase(customization);
    else
      setExtras((list) =>
        list.map((v) => (v.key === active.key ? { ...v, customization } : v)),
      );
  };

  const selectOption = (groupId: string, optionId?: string) => {
    const selectedOptions = { ...active.customization.selectedOptions };
    if (optionId === undefined) delete selectedOptions[groupId];
    else selectedOptions[groupId] = optionId;
    update({ ...active.customization, selectedOptions });
  };

  const toggleIngredient = (id: string) => {
    const ids = active.customization.removedIngredientIds;
    update({
      ...active.customization,
      removedIngredientIds: ids.includes(id)
        ? ids.filter((x) => x !== id)
        : [...ids, id],
    });
  };

  const addVariant = () => {
    setDirty(true);
    setExtras((list) => [
      ...list,
      { key: nextKey, quantity: 1, customization: active.customization },
    ]);
    setActiveKey(nextKey);
    setNextKey(nextKey + 1);
  };

  const changeCount = (step: number) => {
    setDirty(true);
    setExtras((list) =>
      list.map((v) =>
        v.key === active.key ? { ...v, quantity: v.quantity + step } : v,
      ),
    );
  };

  const removeVariant = () => {
    setDirty(true);
    setExtras((list) => list.filter((v) => v.key !== active.key));
    setActiveKey(0);
  };

  const isComplete = (c: OrderItemCustomization) =>
    groups.every(
      (g) =>
        !g.required || g.options.some((o) => o.id === c.selectedOptions[g.id]),
    );
  const used = variants.filter((v) => v.quantity > 0);
  const isValid = used.every((v) => isComplete(v.customization));
  const total = used.reduce(
    (sum, v) => sum + v.quantity * getUnitPrice(food, v.customization),
    0,
  );

  const describe = (c: OrderItemCustomization) =>
    getCustomizationSummary(food, c).join("، ") || "طبق دستور اصلی";

  const save = () => {
    // Identical variants become one order line.
    const merged = new Map<string, CustomizationPortion>();
    used.forEach(({ quantity: count, customization }) => {
      const key = customizationKey(customization);
      const existing = merged.get(key);
      merged.set(key, {
        customization,
        quantity: (existing?.quantity ?? 0) + count,
        unitPrice: getUnitPrice(food, customization),
      });
    });
    onSave([...merged.values()]);
  };

  return (
    <Dialog
      open
      fullWidth
      maxWidth={quantity > 1 ? "md" : "sm"}
      // A stray tap outside must not throw away edits.
      onClose={(_, reason) => {
        if (reason === "backdropClick" && dirty) return;
        onClose();
      }}
      slotProps={{
        paper: { sx: { direction: "rtl", borderRadius: "16px" } },
      }}
    >
      <Stack
        direction="row"
        sx={{
          alignItems: "center",
          px: 2.5,
          py: 1.5,
          borderBottom: `1px solid ${tokens.border}`,
        }}
      >
        <Box sx={{ flex: 1 }}>
          <Typography
            component="h2"
            sx={{ fontSize: 17, fontWeight: 900, color: tokens.text }}
          >
            {food.name}
          </Typography>
          <Typography sx={hintSx}>{fa(quantity)} عدد در سفارش</Typography>
        </Box>
        <IconButton aria-label="بستن" onClick={onClose}>
          <CloseRoundedIcon />
        </IconButton>
      </Stack>

      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          minHeight: 0,
          overflow: { xs: "auto", md: "hidden" },
        }}
      >
        {quantity > 1 && (
          <Stack
            sx={{
              width: { md: 250 },
              flexShrink: 0,
              gap: 1,
              p: 2,
              overflowY: { md: "auto" },
              borderInlineEnd: { md: `1px solid ${tokens.border}` },
            }}
          >
            {variants.map((v) => {
              const selected = v.key === active.key;
              return (
                <ButtonBase
                  key={v.key}
                  aria-pressed={selected}
                  onClick={() => setActiveKey(v.key)}
                  sx={{
                    display: "block",
                    flexShrink: 0,
                    textAlign: "start",
                    p: 1.25,
                    borderRadius: "10px",
                    border: `1px solid ${selected ? tokens.brand : tokens.border}`,
                    bgcolor: selected ? tokens.brandSoft : tokens.surface,
                    ...focusRing,
                  }}
                >
                  <Typography sx={titleSx}>
                    {split ? `${fa(v.quantity)} عدد` : `هر ${fa(quantity)} عدد`}
                  </Typography>
                  <Typography sx={hintSx}>
                    {describe(v.customization)}
                  </Typography>
                  {!isComplete(v.customization) && (
                    <Typography sx={{ fontSize: 12, color: tokens.busy }}>
                      انتخاب الزامی انجام نشده
                    </Typography>
                  )}
                </ButtonBase>
              );
            })}
            <Button
              disabled={baseQuantity <= 1}
              onClick={addVariant}
              startIcon={<AddRoundedIcon />}
              sx={{
                flexShrink: 0,
                gap: 0.5,
                fontWeight: 800,
                color: tokens.brand,
              }}
            >
              یک عدد متفاوت
            </Button>
          </Stack>
        )}

        <Stack
          sx={{
            flex: 1,
            minWidth: 0,
            gap: 2.5,
            p: 2.5,
            overflowY: { md: "auto" },
          }}
        >
          {active.key !== 0 && (
            <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
              <Typography sx={titleSx}>تعداد این ترکیب</Typography>
              <IconButton
                aria-label="کاهش تعداد"
                disabled={active.quantity <= 1}
                onClick={() => changeCount(-1)}
              >
                <RemoveRoundedIcon fontSize="small" />
              </IconButton>
              <Typography sx={titleSx}>{fa(active.quantity)}</Typography>
              <IconButton
                aria-label="افزایش تعداد"
                disabled={baseQuantity <= 1}
                onClick={() => changeCount(1)}
              >
                <AddRoundedIcon fontSize="small" />
              </IconButton>
              <Button
                color="error"
                onClick={removeVariant}
                sx={{ marginInlineStart: "auto", fontWeight: 700 }}
              >
                حذف این ترکیب
              </Button>
            </Stack>
          )}

          {groups.map((group) => (
            <Section
              key={group.id}
              title={group.name}
              hint={group.required ? "الزامی، یک مورد" : "اختیاری"}
            >
              {!group.required && !group.defaultOptionId && (
                <Row
                  role="radio"
                  label="هیچ‌کدام"
                  checked={!active.customization.selectedOptions[group.id]}
                  onClick={() => selectOption(group.id)}
                />
              )}
              {group.options.map((option) => (
                <Row
                  key={option.id}
                  role="radio"
                  label={option.name}
                  note={
                    option.priceDelta
                      ? `${formatPrice(Math.abs(option.priceDelta))} ${option.priceDelta > 0 ? "اضافه" : "کمتر"}`
                      : undefined
                  }
                  checked={
                    active.customization.selectedOptions[group.id] === option.id
                  }
                  onClick={() => selectOption(group.id, option.id)}
                />
              ))}
            </Section>
          ))}

          {removable.length > 0 && (
            <Section title="مواد غذا" hint="تیک هر مورد را بردارید تا حذف شود">
              {removable.map((ingredient) => {
                const removed =
                  active.customization.removedIngredientIds.includes(
                    ingredient.id,
                  );
                return (
                  <Row
                    key={ingredient.id}
                    role="checkbox"
                    label={ingredient.name}
                    checked={!removed}
                    struck={removed}
                    note={removed ? "حذف شد" : undefined}
                    onClick={() => toggleIngredient(ingredient.id)}
                  />
                );
              })}
            </Section>
          )}
        </Stack>
      </Box>

      <Stack
        direction="row"
        sx={{
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1,
          px: 2.5,
          py: 1.5,
          borderTop: `1px solid ${tokens.border}`,
        }}
      >
        <Box sx={{ marginInlineEnd: "auto" }}>
          <Typography sx={hintSx}>جمع این قلم</Typography>
          <Typography sx={{ ...titleSx, fontSize: 15 }}>
            {formatPrice(total)}
          </Typography>
        </Box>
        <Button
          color="inherit"
          onClick={() => update(defaults)}
          sx={{ fontWeight: 700, color: tokens.textMuted }}
        >
          بازگشت به دستور اصلی
        </Button>
        <Button color="inherit" onClick={onClose} sx={{ fontWeight: 700 }}>
          انصراف
        </Button>
        <Button
          variant="contained"
          disableElevation
          disabled={!isValid}
          onClick={save}
          sx={{
            minWidth: 130,
            minHeight: 44,
            borderRadius: "10px",
            fontWeight: 800,
          }}
        >
          ثبت تغییرات
        </Button>
      </Stack>
    </Dialog>
  );
};

export default ItemCustomizationDialog;
