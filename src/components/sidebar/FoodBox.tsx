import { useState } from "react";
import {
  Box,
  ButtonBase,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import MoreVertRoundedIcon from "@mui/icons-material/MoreVertRounded";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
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

const STOCK_WARNING_THRESHOLD = 10;

const stockStatus = (capacity: number) => {
  if (capacity <= 0) {
    return {
      color: tokens.busy,
      background: tokens.busySoft,
      label: "ناموجود",
    };
  }

  if (capacity <= STOCK_WARNING_THRESHOLD) {
    return {
      color: "#C58A21",
      background: "#FFF0D1",
      label: "موجودی کم",
    };
  }

  return {
    color: tokens.free,
    background: tokens.freeSoft,
    label: "موجود",
  };
};

const FoodBox = <T extends Item>({
  items,
  handleSelectItem,
  selectedItemId,
  type,
}: Props<T>) => {
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

  const closeMenu = () => setMenuAnchor(null);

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
          const food = item as Food;
          const price = food.price;
          const capacity = Math.max(0, food.capacity ?? 0);

          const status = stockStatus(capacity);
          const isSelected = selectedItemId === item.id;

          return (
            <Box
              key={item.id}
              sx={{
                minWidth: 0,
                minHeight: 76,
                display: "flex",
                alignItems: "stretch",
                borderRadius: "14px",
                bgcolor: isSelected
                  ? "rgba(213,164,76,0.14)"
                  : "rgba(255,255,255,0.08)",
                border: "1px solid",
                borderColor: isSelected ? tokens.accent : status.color,
                boxShadow: isSelected ? `0 0 0 1px ${tokens.accent}40` : "none",
                transition:
                  "background-color 150ms ease, border-color 150ms ease",
                "&:hover": {
                  bgcolor: isSelected
                    ? "rgba(213,164,76,0.2)"
                    : "rgba(255,255,255,0.14)",
                },
                "&:hover .food-menu-button": {
                  opacity: 1,
                },
              }}
            >
              {/* Food selection */}
              <ButtonBase
                onClick={() => handleSelectItem(item)}
                aria-label={`افزودن ${item.name}`}
                sx={{
                  flex: 1,
                  minWidth: 0,
                  p: 1.25,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "stretch",
                  justifyContent: "space-between",
                  textAlign: "start",
                  gap: 0.75,
                  borderRadius: "13px",
                  ...focusRing,
                  ...calm,
                }}
              >
                <Box
                  sx={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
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

                  {/* Food options */}
                  <IconButton
                    className="food-menu-button"
                    size="small"
                    aria-label={`گزینه‌های ${item.name}`}
                    aria-haspopup="true"
                    onClick={(event) => setMenuAnchor(event.currentTarget)}
                    sx={{
                      alignSelf: "flex-start",
                      width: 29,
                      height: 29,
                      flexShrink: 0,
                      color: "rgba(255,255,255,0.7)",
                      opacity: 0.65,
                      transition: "all 150ms ease",
                      "&:hover": {
                        color: "common.white",
                        bgcolor: "rgba(255,255,255,0.15)",
                      },
                      ...focusRing,
                    }}
                  >
                    <MoreVertRoundedIcon sx={{ fontSize: 19 }} />
                  </IconButton>
                </Box>

                <Box
                  sx={{
                    width: "100%",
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
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      flexShrink: 0,
                      px: 0.75,
                      py: 0.35,
                      borderRadius: "7px",
                      bgcolor: `${status.color}20`,
                    }}
                  >
                    <Inventory2OutlinedIcon
                      sx={{
                        fontSize: 13,
                        color: status.color,
                      }}
                    />

                    <Typography
                      sx={{
                        fontSize: 11,
                        fontWeight: 800,
                        color: status.color,
                        whiteSpace: "nowrap",
                        mt: 0.5,
                      }}
                    >
                      {fa(capacity)}
                    </Typography>
                  </Box>
                </Box>
              </ButtonBase>
            </Box>
          );
        })}
      </Box>

      {/* Shared food options menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={closeMenu}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "left",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        slotProps={{
          paper: {
            sx: {
              minWidth: 165,
              mt: 0.5,
              p: 0.5,
              borderRadius: "13px",
              border: `1px solid ${tokens.border}`,
              boxShadow: "0 8px 28px rgba(20,48,45,0.14)",
            },
          },
        }}
      >
        <MenuItem
          onClick={closeMenu}
          sx={{
            minHeight: 40,
            gap: 1,
            borderRadius: "9px",
            fontSize: 13,
            fontWeight: 600,
            color: tokens.text,
          }}
        >
          <Inventory2OutlinedIcon
            sx={{ fontSize: 18, color: tokens.textMuted }}
          />
          مدیریت موجودی
        </MenuItem>

        <MenuItem
          onClick={closeMenu}
          sx={{
            minHeight: 40,
            gap: 1,
            borderRadius: "9px",
            fontSize: 13,
            fontWeight: 600,
            color: tokens.text,
          }}
        >
          <MoreVertRoundedIcon sx={{ fontSize: 18, color: tokens.textMuted }} />
          ویرایش محصول
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default FoodBox;
