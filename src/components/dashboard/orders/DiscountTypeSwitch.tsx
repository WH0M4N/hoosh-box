import { Box, ButtonBase, Typography } from "@mui/material";
import { tokens } from "../../../ui/tokens";

interface Props {
  value: "amount" | "percent";
  onChange: (value: "amount" | "percent") => void;
}

const DiscountTypeSwitch = ({ value, onChange }: Props) => {
  const options = [
    { value: "amount" as const, label: "مبلغی" },
    { value: "percent" as const, label: "درصدی" },
  ];

  return (
    <Box
      sx={{
        position: "relative",
        isolation: "isolate",
        display: "flex",
        flex: "0 0 116px",
        minWidth: 116,
        height: 40,
        p: 0.4,
        gap: 0.4,
        borderRadius: "10px",
        bgcolor: "#F0F4F2",
        border: `1px solid ${tokens.border}`,
        overflow: "hidden",
      }}
    >
      {/* Sliding indicator */}
      <Box
        sx={{
          position: "absolute",
          top: 3,
          right: 3,
          bottom: 3,
          width: "calc(50% - 3px)",
          borderRadius: "7px",
          bgcolor: tokens.surface,
          boxShadow: "0 1px 4px rgba(20,48,45,0.13)",
          transform:
            value === "percent" ? "translateX(-100%)" : "translateX(0)",
          transition: "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
          pointerEvents: "none",
          zIndex: -1,
        }}
      />

      {options.map((option) => {
        const selected = value === option.value;

        return (
          <ButtonBase
            key={option.value}
            onClick={() => onChange(option.value)}
            aria-pressed={selected}
            sx={{
              position: "relative",
              zIndex: 1,
              flex: 1,
              minWidth: 0,
              borderRadius: "7px",
              fontSize: 11,
              fontWeight: selected ? 800 : 600,
              color: selected ? tokens.brand : tokens.textMuted,
              transition: "color 300ms ease, font-weight 300ms ease",
              ...(!selected && {
                "&:hover": {
                  color: tokens.text,
                },
              }),
            }}
          >
            <Typography variant="caption">{option.label}</Typography>
          </ButtonBase>
        );
      })}
    </Box>
  );
};

export default DiscountTypeSwitch;
