import {
  Box,
  ButtonBase,
  Checkbox,
  Radio,
  Stack,
  Typography,
} from "@mui/material";
import type {
  Food,
  OrderItemCustomization,
} from "../../../../shared/types/Category";
import { tokens, focusRing, formatPrice } from "../../../../ui/tokens";

type Recipe = NonNullable<Food["recipe"]>;
type ModifierGroup = NonNullable<Recipe["modifierGroups"]>[number];
type Ingredient = Recipe["ingredients"][number];

interface Props {
  groups: ModifierGroup[];
  removable: Ingredient[];
  customization: OrderItemCustomization;
  onSelectOption: (groupId: string, optionId?: string) => void;
  onToggleIngredient: (id: string) => void;
}

const titleSx = {
  fontSize: 13.5,
  fontWeight: 800,
  color: tokens.text,
};

const hintSx = {
  fontSize: 12,
  color: tokens.textMuted,
};

const Section = ({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: React.ReactNode;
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
        "& > * + *": {
          borderTop: `1px solid ${tokens.border}`,
        },
      }}
    >
      {children}
    </Box>
  </Box>
);

const ChoiceRow = ({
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

const CustomizationOptions = ({
  groups,
  removable,
  customization,
  onSelectOption,
  onToggleIngredient,
}: Props) => {
  return (
    <Stack sx={{ gap: 2.5 }}>
      {groups.map((group) => (
        <Section
          key={group.id}
          title={group.name}
          hint={group.required ? "الزامی، یک مورد" : "اختیاری"}
        >
          {!group.required && !group.defaultOptionId && (
            <ChoiceRow
              role="radio"
              label="هیچ‌کدام"
              checked={!customization.selectedOptions[group.id]}
              onClick={() => onSelectOption(group.id)}
            />
          )}

          {group.options.map((option) => (
            <ChoiceRow
              key={option.id}
              role="radio"
              label={option.name}
              note={
                option.priceDelta
                  ? `${formatPrice(Math.abs(option.priceDelta))} ${
                      option.priceDelta > 0 ? "اضافه" : "کمتر"
                    }`
                  : undefined
              }
              checked={customization.selectedOptions[group.id] === option.id}
              onClick={() => onSelectOption(group.id, option.id)}
            />
          ))}
        </Section>
      ))}

      {removable.length > 0 && (
        <Section title="مواد غذا" hint="تیک هر مورد را بردارید تا حذف شود">
          {removable.map((ingredient) => {
            const removed = customization.removedIngredientIds.includes(
              ingredient.id,
            );

            return (
              <ChoiceRow
                key={ingredient.id}
                role="checkbox"
                label={ingredient.name}
                checked={!removed}
                struck={removed}
                note={removed ? "حذف شد" : undefined}
                onClick={() => onToggleIngredient(ingredient.id)}
              />
            );
          })}
        </Section>
      )}
    </Stack>
  );
};

export default CustomizationOptions;
