import { Box, ButtonBase, Typography } from "@mui/material";
import type { Category, Food } from "../../types/Category";

type BoxType = "foods" | "categories";

type Item = Category | Food;

interface Props<T extends Item> {
  items: T[];
  handleSelectItem: (item: T) => void;
  selectedItemId?: T["id"] | null;
  type: BoxType;
}

const FoodBox = <T extends Item>({
  items,
  handleSelectItem,
  selectedItemId,
  type,
}: Props<T>) => {
  return (
    <Box
      sx={{
        flex: type === "foods" ? 1 : "0 0 auto",
        minHeight: type === "foods" ? 0 : "auto",
        maxHeight: type === "categories" ? 180 : undefined,
        overflowY: "auto",
        overflowX: "hidden",
        p: 1,
        border: "1px solid",
        borderColor: "rgba(255,255,255,0.12)",
        borderRadius: "14px",
        bgcolor: "primary.dark",

        "&::-webkit-scrollbar": {
          width: "5px",
        },

        "&::-webkit-scrollbar-thumb": {
          bgcolor: "#899690",
          borderRadius: "10px",
        },

        "&::-webkit-scrollbar-track": {
          bgcolor: "transparent",
        },
      }}
    >
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns:
            type === "categories"
              ? "repeat(auto-fill, minmax(100px, 1fr))"
              : "repeat(2, minmax(0, 1fr))",
          gap: 1,
        }}
      >
        {items.map((item) => {
          const isSelected =
            type === "categories" && selectedItemId === item.id;

          return (
            <ButtonBase
              key={item.id}
              onClick={() => handleSelectItem(item)}
              aria-pressed={type === "categories" ? isSelected : undefined}
              sx={{
                minWidth: 0,
                minHeight: type === "categories" ? 44 : 52,
                px: 1,
                py: 1,
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",

                bgcolor: isSelected
                  ? "rgba(255,255,255,0.16)"
                  : "rgba(255,255,255,0.07)",

                border: "1px solid",
                borderColor: isSelected
                  ? "secondary.main"
                  : "rgba(255,255,255,0.08)",

                transition:
                  "background-color 150ms ease, border-color 150ms ease",

                "&:hover": {
                  bgcolor: "rgba(255,255,255,0.12)",
                  borderColor: isSelected
                    ? "secondary.main"
                    : "rgba(255,255,255,0.2)",
                },

                "&:focus-visible": {
                  outline: "2px solid",
                  outlineColor: "secondary.main",
                  outlineOffset: "2px",
                },

                ...(isSelected && {
                  color: "secondary.main",
                }),
              }}
            >
              <Typography
                sx={{
                  color: "grey.50",
                  fontSize: type === "categories" ? 14 : 15,
                  fontWeight: isSelected ? 700 : 500,
                  textAlign: "center",
                  lineHeight: 1.5,
                  overflowWrap: "anywhere",
                  display: "-webkit-box",
                  WebkitBoxOrient: "vertical",
                  WebkitLineClamp: 2,
                  overflow: "hidden",
                }}
              >
                {item.name}
              </Typography>
            </ButtonBase>
          );
        })}
      </Box>
    </Box>
  );
};

export default FoodBox;
