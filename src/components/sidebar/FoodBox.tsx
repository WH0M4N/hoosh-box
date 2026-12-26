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
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import type { Category, Food } from "../../shared/types/Category";
import { calm, fa, focusRing, thinScroll, tokens } from "../../ui/tokens";

type BoxType = "foods" | "categories";
type Item = Category | Food;

interface Props<T extends Item> {
  items: T[];
  handleSelectItem: (item: T) => void;
  selectedItemId?: T["id"] | null;
  type: BoxType;
  /** How many of each food are in the current order. */
  quantities?: Partial<Record<Food["id"], number>>;
  onManageStock?: (food: Food) => void;
  onEditFood?: (food: Food) => void;
}

const STOCK_WARNING_THRESHOLD = 10;
const CATEGORY_HEIGHT = 46;
const CATEGORY_GAP = 6;
const VISIBLE_CATEGORY_ROWS = 5;

/** Only exceptions get a label. An untracked capacity counts as available. */
const stockNote = (capacity: number | null | undefined) => {
  if (capacity == null || capacity > STOCK_WARNING_THRESHOLD) return null;
  if (capacity <= 0) return { label: "ناموجود", color: "#FF9D94" };
  return { label: `تنها ${fa(capacity)} عدد`, color: "#FFB38A" };
};

const menuItemSx = {
  minHeight: 40,
  gap: 1,
  borderRadius: "8px",
  fontSize: 13,
  fontWeight: 600,
  color: tokens.text,
};

const FoodBox = <T extends Item>({
  items,
  handleSelectItem,
  selectedItemId,
  type,
  quantities,
  onManageStock,
  onEditFood,
}: Props<T>) => {
  const [menu, setMenu] = useState<{ anchor: HTMLElement; food: Food } | null>(
    null,
  );
  const closeMenu = () => setMenu(null);
  const hasActions = Boolean(onManageStock || onEditFood);

  if (type === "categories") {
    return (
      <Box
        role="group"
        aria-label="دسته‌بندی‌ها"
        sx={{
          flexShrink: 0,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))",
          gridAutoRows: `${CATEGORY_HEIGHT}px`,
          gap: `${CATEGORY_GAP}px`,
          // Always ends on a full row, never a sliced one.
          maxHeight:
            VISIBLE_CATEGORY_ROWS * CATEGORY_HEIGHT +
            (VISIBLE_CATEGORY_ROWS - 1) * CATEGORY_GAP,
          overflowY: "auto",
          scrollSnapType: "y mandatory",
          ...thinScroll("rgba(255,255,255,0.28)"),
        }}
      >
        {items.map((item) => {
          const isSelected = selectedItemId === item.id;

          return (
            <ButtonBase
              key={item.id}
              aria-pressed={isSelected}
              onClick={() => handleSelectItem(item)}
              sx={{
                minWidth: 0,
                px: 1,
                scrollSnapAlign: "start",
                borderRadius: "10px",
                fontFamily: (theme) => theme.typography.fontFamily,
                fontSize: 14,
                fontWeight: isSelected ? 800 : 500,
                lineHeight: 1.4,
                color: isSelected ? tokens.accentInk : "rgba(255,255,255,0.88)",
                bgcolor: isSelected ? tokens.accent : "rgba(255,255,255,0.07)",
                "&:hover": {
                  bgcolor: isSelected
                    ? tokens.accent
                    : "rgba(255,255,255,0.13)",
                },
                ...focusRing,
                ...calm,
              }}
            >
              {item.name}
            </ButtonBase>
          );
        })}
      </Box>
    );
  }

  return (
    <Box
      sx={{
        flex: 1,
        minHeight: 0,
        overflowY: "auto",
        ...thinScroll("rgba(255,255,255,0.28)"),
      }}
    >
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
          gap: 1,
        }}
      >
        {items.map((item) => {
          const food = item as Food;
          const note = stockNote(food.capacity);
          // const soldOut = food.capacity != null && food.capacity <= 0;
          const quantity = quantities?.[food.id] ?? 0;
          const inOrder = quantity > 0;

          return (
            <Box
              key={food.id}
              sx={{
                minWidth: 0,
                display: "flex",
                borderRadius: "12px",
                border: "1px solid",
                borderColor: inOrder ? tokens.accent : "transparent",
                bgcolor: "rgba(255,255,255,0.07)",
                "&:hover": {
                  bgcolor: "rgba(255,255,255,0.13)",
                },
              }}
            >
              <ButtonBase
                // disabled={soldOut}
                onClick={() => handleSelectItem(item)}
                sx={{
                  flex: 1,
                  minWidth: 0,
                  minHeight: 88,
                  p: 1.25,
                  flexDirection: "column",
                  alignItems: "stretch",
                  justifyContent: "space-between",
                  gap: 1,
                  textAlign: "start",
                  borderRadius: "11px",
                  // opacity: soldOut ? 0.5 : 1,
                  ...focusRing,
                  ...calm,
                }}
              >
                <Typography
                  component="span"
                  sx={{
                    color: "common.white",
                    fontSize: 14.5,
                    fontWeight: 700,
                    lineHeight: 1.5,
                  }}
                >
                  {food.name}
                </Typography>

                <Box
                  component="span"
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 0.5,
                  }}
                >
                  <Typography
                    component="span"
                    sx={{ fontSize: 13, color: "rgba(255,255,255,0.72)" }}
                  >
                    {typeof food.price === "number"
                      ? `${fa(food.price)} تومان`
                      : ""}
                  </Typography>

                  {note && (
                    <Typography
                      component="span"
                      sx={{ fontSize: 12, fontWeight: 700, color: note.color }}
                    >
                      {note.label}
                    </Typography>
                  )}

                  {inOrder && (
                    <Box
                      component="span"
                      aria-label={`${fa(quantity)} عدد در سفارش`}
                      sx={{
                        minWidth: 24,
                        px: 0.75,
                        borderRadius: "6px",
                        bgcolor: tokens.accent,
                        color: tokens.accentInk,
                        fontSize: 13,
                        fontWeight: 800,
                        lineHeight: "22px",
                        textAlign: "center",
                      }}
                    >
                      {fa(quantity)}
                    </Box>
                  )}
                </Box>
              </ButtonBase>

              {/* A sibling of the card button: buttons cannot be nested. */}
              {hasActions && (
                <IconButton
                  size="small"
                  aria-label={`گزینه‌های ${food.name}`}
                  aria-haspopup="menu"
                  onClick={(event) =>
                    setMenu({ anchor: event.currentTarget, food })
                  }
                  sx={{
                    alignSelf: "flex-start",
                    m: 0.5,
                    color: "rgba(255,255,255,0.65)",
                    ...focusRing,
                  }}
                >
                  <MoreVertRoundedIcon sx={{ fontSize: 19 }} />
                </IconButton>
              )}
            </Box>
          );
        })}
      </Box>

      <Menu
        anchorEl={menu?.anchor}
        open={Boolean(menu)}
        onClose={closeMenu}
        slotProps={{
          paper: {
            sx: {
              minWidth: 165,
              borderRadius: "12px",
              border: `1px solid ${tokens.border}`,
              boxShadow: "0 8px 28px rgba(20,48,45,0.14)",
            },
          },
        }}
      >
        {onManageStock && (
          <MenuItem
            sx={menuItemSx}
            onClick={() => {
              if (menu) onManageStock(menu.food);
              closeMenu();
            }}
          >
            <Inventory2OutlinedIcon
              sx={{ fontSize: 18, color: tokens.textMuted }}
            />
            مدیریت موجودی
          </MenuItem>
        )}
        {onEditFood && (
          <MenuItem
            sx={menuItemSx}
            onClick={() => {
              if (menu) onEditFood(menu.food);
              closeMenu();
            }}
          >
            <EditOutlinedIcon sx={{ fontSize: 18, color: tokens.textMuted }} />
            ویرایش محصول
          </MenuItem>
        )}
      </Menu>
    </Box>
  );
};

export default FoodBox;
