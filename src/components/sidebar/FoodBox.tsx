import { Box, ButtonBase, Typography } from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import type { Category, Food } from "../../shared/types/Category";
import { calm, fa, focusRing, thinScroll, tokens } from "../../ui/tokens";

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
  /* ---------- Categories: roomy, thumb-sized tiles ---------- */
  if (type === "categories") {
    return (
      <Box
        role="tablist"
        sx={{
          flex: "0 0 auto",
          maxHeight: 250,
          overflowY: "auto",
          overflowX: "hidden",
          p: 1,
          borderRadius: "16px",
          bgcolor: "rgba(0,0,0,0.2)",
          boxShadow: "inset 0 1px 6px rgba(0,0,0,0.25)",
          ...thinScroll("rgba(255,255,255,0.28)"),
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))",
            gap: 1,
          }}
        >
          {items.map((item) => {
            const isSelected = selectedItemId === item.id;

            return (
              <ButtonBase
                key={item.id}
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectItem(item)}
                sx={{
                  minWidth: 0,
                  minHeight: 58,
                  px: 1,
                  borderRadius: "14px",
                  fontSize: 14.5,
                  fontWeight: isSelected ? 800 : 600,
                  textAlign: "center",
                  lineHeight: 1.45,
                  color: isSelected
                    ? tokens.accentInk
                    : "rgba(255,255,255,0.9)",
                  bgcolor: isSelected
                    ? tokens.accent
                    : "rgba(255,255,255,0.08)",
                  border: "1px solid",
                  borderColor: isSelected
                    ? tokens.accent
                    : "rgba(255,255,255,0.1)",
                  boxShadow: isSelected
                    ? "0 4px 12px rgba(0,0,0,0.25)"
                    : "none",
                  transition:
                    "background-color 150ms ease, color 150ms ease, transform 90ms ease",
                  "&:hover": {
                    bgcolor: isSelected
                      ? tokens.accent
                      : "rgba(255,255,255,0.15)",
                  },
                  "&:active": { transform: "scale(0.96)" },
                  ...focusRing,
                  ...calm,
                }}
              >
                <Box
                  component="span"
                  sx={{
                    display: "-webkit-box",
                    WebkitBoxOrient: "vertical",
                    WebkitLineClamp: 2,
                    overflow: "hidden",
                    overflowWrap: "anywhere",
                  }}
                >
                  <Typography>{item.name}</Typography>
                </Box>
              </ButtonBase>
            );
          })}
        </Box>
      </Box>
    );
  }

  /* ---------- Foods: tappable menu tiles ---------- */
  return (
    <Box
      sx={{
        flex: 1,
        minHeight: 0,
        overflowY: "auto",
        overflowX: "hidden",
        p: 1,
        borderRadius: "16px",
        bgcolor: "rgba(0,0,0,0.2)",
        boxShadow: "inset 0 1px 6px rgba(0,0,0,0.25)",
        ...thinScroll("rgba(255,255,255,0.28)"),
      }}
    >
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: 1,
        }}
      >
        {items.map((item) => {
          const price = (item as Food).price;

          return (
            <ButtonBase
              key={item.id}
              onClick={() => handleSelectItem(item)}
              aria-label={`افزودن ${item.name}`}
              sx={{
                minWidth: 0,
                minHeight: 88,
                p: 1.25,
                borderRadius: "14px",
                display: "flex",
                flexDirection: "column",
                alignItems: "stretch",
                justifyContent: "space-between",
                textAlign: "start",
                gap: 0.75,
                bgcolor: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.1)",
                transition:
                  "background-color 150ms ease, border-color 150ms ease, transform 90ms ease",
                "&:hover": {
                  bgcolor: "rgba(255,255,255,0.15)",
                  borderColor: "rgba(255,255,255,0.28)",
                },
                "&:hover .food-add": {
                  bgcolor: tokens.accent,
                  color: tokens.accentInk,
                },
                "&:active": { transform: "scale(0.96)" },
                ...focusRing,
                ...calm,
              }}
            >
              <Typography
                sx={{
                  color: "common.white",
                  fontSize: 14,
                  fontWeight: 700,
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

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 0.5,
                }}
              >
                <Typography
                  component="span"
                  sx={{
                    fontSize: 12.5,
                    fontWeight: 600,
                    color: "rgba(255,255,255,0.7)",
                  }}
                >
                  {typeof price === "number" ? `${fa(price)} تومان` : ""}
                </Typography>

                <Box
                  className="food-add"
                  sx={{
                    width: 26,
                    height: 26,
                    flexShrink: 0,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: "9px",
                    color: tokens.accent,
                    bgcolor: `${tokens.accent}29`,
                    transition: "background-color 150ms ease, color 150ms ease",
                  }}
                >
                  <AddRoundedIcon sx={{ fontSize: 18 }} />
                </Box>
              </Box>
            </ButtonBase>
          );
        })}
      </Box>
    </Box>
  );
};

export default FoodBox;
