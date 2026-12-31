import { useState } from "react";
import { Box, Dialog, IconButton, Stack, Typography } from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";

import type {
  Food,
  OrderItemCustomization,
} from "../../../shared/types/Category";
import { fa, tokens } from "../../../ui/tokens";
import {
  createDefaultCustomization,
  customizationKey,
  getCustomizationSummary,
  getUnitPrice,
} from "../../../utils/foodCustomization";
import type { CustomizationPortion } from "../../../utils/orderLines";
import CustomizationDialogFooter from "./orderCustomization/CustomizationDialogFooter";
import CustomizationOptions from "./orderCustomization/CustomizationOptions";
import CustomizationVariantList, {
  type CustomizationVariant,
} from "./orderCustomization/CustomizationVariantList";

interface Props {
  food: Food;
  quantity: number;
  value: OrderItemCustomization;
  onClose: () => void;
  onSave: (portions: CustomizationPortion[]) => void;
}

const titleSx = {
  fontSize: 13.5,
  fontWeight: 800,
  color: tokens.text,
};

const hintSx = { fontSize: 12, color: tokens.textMuted };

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

  const [base, setBase] = useState<OrderItemCustomization>(() => ({
    removedIngredientIds: value.removedIngredientIds,
    selectedOptions: {
      ...defaults.selectedOptions,
      ...value.selectedOptions,
    },
  }));

  const [extras, setExtras] = useState<CustomizationVariant[]>([]);
  const [activeKey, setActiveKey] = useState(0);
  const [nextKey, setNextKey] = useState(1);
  // const [dirty, setDirty] = useState(false);

  const baseQuantity =
    quantity - extras.reduce((sum, v) => sum + v.quantity, 0);

  const variants: CustomizationVariant[] = [
    { key: 0, quantity: baseQuantity, customization: base },
    ...extras,
  ];

  const active = variants.find((v) => v.key === activeKey) ?? variants[0];
  const split = extras.length > 0;

  const update = (customization: OrderItemCustomization) => {
    // setDirty(true);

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
    // setDirty(true);

    setExtras((list) => [
      ...list,
      {
        key: nextKey,
        quantity: 1,
        customization: active.customization,
      },
    ]);

    setActiveKey(nextKey);
    setNextKey(nextKey + 1);
  };

  const changeCount = (step: number) => {
    // setDirty(true);

    setExtras((list) =>
      list.map((v) =>
        v.key === active.key ? { ...v, quantity: v.quantity + step } : v,
      ),
    );
  };

  const removeVariant = (key: number) => {
    // setDirty(true);
    setExtras((list) => list.filter((v) => v.key !== key));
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
      // onClose={(_, reason) => {
      //   if (reason === "backdropClick" && dirty) return;
      //   onClose();
      // }}
      onClose={() => {
        onClose();
      }}
      slotProps={{
        paper: {
          sx: {
            direction: "rtl",
            borderRadius: "16px",
            height: quantity > 1 ? "min(680px, calc(100dvh - 48px))" : "auto",
            maxHeight: "calc(100dvh - 48px)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          },
        },
      }}
    >
      {/* Header */}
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

      {/* Content */}
      <Box
        sx={{
          display: "flex",
          flex: 1,
          minHeight: 0,
          overflow: "hidden",
          flexDirection: { xs: "column", md: "row" },
        }}
      >
        {quantity > 1 && (
          <CustomizationVariantList
            variants={variants}
            activeKey={activeKey}
            quantity={quantity}
            baseQuantity={baseQuantity}
            split={split}
            describe={describe}
            isComplete={isComplete}
            onSelect={setActiveKey}
            onAdd={addVariant}
            onRemove={removeVariant}
          />
        )}

        <Stack
          sx={{
            flex: 1,
            minWidth: 0,
            minHeight: 0,
            gap: 2.5,
            p: 2.5,
            overflowY: "auto",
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
            </Stack>
          )}

          <CustomizationOptions
            groups={groups}
            removable={removable}
            customization={active.customization}
            onSelectOption={selectOption}
            onToggleIngredient={toggleIngredient}
          />
        </Stack>
      </Box>

      {/* Footer */}
      <CustomizationDialogFooter
        total={total}
        isValid={isValid}
        onReset={() => update(defaults)}
        onClose={onClose}
        onSave={save}
      />
    </Dialog>
  );
};

export default ItemCustomizationDialog;
