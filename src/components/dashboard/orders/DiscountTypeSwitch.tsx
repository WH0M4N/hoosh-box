import { Box, ButtonBase, Typography } from "@mui/material";
import { calm, tokens, focusRing } from "../../../ui/tokens";
import type { OrderDiscount } from "../../../types/orders";

const DiscountTypeSwitch = ({
  value,
  onChange,
}: {
  value: OrderDiscount["type"];
  onChange: (type: OrderDiscount["type"]) => void;
}) => {
  const options: { value: OrderDiscount["type"]; label: string }[] = [
    { value: "amount", label: "مبلغ" },
    { value: "percent", label: "درصد" },
  ];

  return (
    <Box
      role="radiogroup"
      aria-label="نوع تخفیف"
      sx={{
        position: "relative",
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        width: 132,
        height: 40,
        p: "3px",
        borderRadius: "12px",
        bgcolor: "rgba(255,255,255,0.14)",
        direction: "rtl",
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: "absolute",
          top: 3,
          bottom: 3,
          width: "calc(50% - 3px)",
          insetInlineStart: value === "amount" ? "3px" : "50%",
          borderRadius: "9px",
          bgcolor: "common.white",
          boxShadow: "0 2px 6px rgba(0,0,0,0.25)",
          transition: "inset-inline-start 240ms cubic-bezier(0.4, 0, 0.2, 1)",
          ...calm,
        }}
      />
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <ButtonBase
            key={option.value}
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            sx={{
              position: "relative",
              zIndex: 1,
              borderRadius: "9px",
              fontSize: 13,
              fontWeight: 800,
              color: selected ? tokens.text : "rgba(255,255,255,0.85)",
              transition: "color 200ms ease",
              ...focusRing,
              ...calm,
            }}
          >
            <Typography>{option.label}</Typography>
          </ButtonBase>
        );
      })}
    </Box>
  );
};

export default DiscountTypeSwitch;
