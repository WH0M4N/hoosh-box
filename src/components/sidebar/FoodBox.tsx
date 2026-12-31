import { useState } from "react";
import {
  Box,
  ButtonBase,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import MoreHorizRoundedIcon from "@mui/icons-material/MoreHorizRounded";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import type { Category, Food } from "../../shared/types/Category";
import { calm, fa, focusRing, thinScroll, tokens } from "../../ui/tokens";

type BoxType = "foods" | "categories";
type Item = Category | Food;

export type FoodStockStatus = "available" | "low" | "unavailable";

interface Props<T extends Item> {
  items: T[];
  handleSelectItem: (item: T) => void;
  selectedItemId?: T["id"] | null;
  type: BoxType;
  quantities?: Partial<Record<Food["id"], number>>;
  stockStatus?: Partial<Record<Food["id"], FoodStockStatus>>;
  onManageStock?: (food: Food) => void;
  onEditFood?: (food: Food) => void;
}

const CATEGORY_HEIGHT = 46;
const CATEGORY_GAP = 6;
const VISIBLE_CATEGORY_ROWS = 5;

const stockColors: Record<FoodStockStatus, string> = {
  available: "#55C99A",
  low: "#E7B85B",
  unavailable: "#E77C75",
};

const menuItemSx = {
  minHeight: 42,
  gap: 1.25,
  borderRadius: "9px",
  mx: 0.5,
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
  stockStatus,
  onManageStock,
  onEditFood,
}: Props<T>) => {
  const [menu, setMenu] = useState<{
    anchor: HTMLElement;
    food: Food;
  } | null>(null);

  const closeMenu = () => setMenu(null);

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
          const isSelected = selectedItemId === food.id;
          const quantity = quantities?.[food.id] ?? 0;
          const inOrder = quantity > 0;
          const status = stockStatus?.[food.id] ?? "available";
          const statusColor = stockColors[status];

          return (
            <Box
              key={food.id}
              sx={{
                minWidth: 0,
                display: "flex",
                position: "relative",
                overflow: "hidden",
                borderRadius: "12px",
                border: "1px solid",
                borderColor: isSelected ? tokens.accent : `${statusColor}55`,
                bgcolor: "rgba(255,255,255,0.07)",
                transition:
                  "border-color 160ms ease, background-color 160ms ease",
                "&:hover": {
                  bgcolor: "rgba(255,255,255,0.11)",
                },
                "&::after": {
                  content: '""',
                  position: "absolute",
                  right: 0,
                  top: "12%",
                  bottom: "12%",
                  width: "3px",
                  borderRadius: "3px 0 0 3px",
                  bgcolor: "statusColor",
                  pointerEvents: "none",
                },
              }}
            >
              <ButtonBase
                onClick={() => handleSelectItem(item)}
                aria-pressed={isSelected}
                sx={{
                  flex: 1,
                  minWidth: 0,
                  minHeight: 88,
                  p: 1.25,
                  pr: 1.75,
                  flexDirection: "column",
                  alignItems: "stretch",
                  justifyContent: "space-between",
                  gap: 1,
                  textAlign: "start",
                  borderRadius: "11px",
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
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 0.5,
                    width: "100%",
                  }}
                >
                  <Typography
                    component="span"
                    sx={{
                      fontSize: 13,
                      color: "rgba(255,255,255,0.72)",
                    }}
                  >
                    {typeof food.price === "number"
                      ? `${fa(food.price)} تومان`
                      : ""}
                  </Typography>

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

              <IconButton
                size="small"
                aria-label={`گزینه‌های ${food.name}`}
                aria-haspopup="menu"
                aria-expanded={menu?.food.id === food.id}
                onClick={(event) => {
                  event.stopPropagation();
                  setMenu({
                    anchor: event.currentTarget,
                    food,
                  });
                }}
                sx={{
                  alignSelf: "flex-start",
                  m: 0.5,
                  mt: 0.75,
                  color: "rgba(255,255,255,0.65)",
                  borderRadius: "8px",
                  "&:hover": {
                    color: "common.white",
                    bgcolor: "rgba(255,255,255,0.12)",
                  },
                  position: "absolute",
                  top: 1,
                  left: 3,
                  ...focusRing,
                }}
              >
                <MoreHorizRoundedIcon sx={{ fontSize: 20 }} />
              </IconButton>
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
              minWidth: 175,
              p: 0.5,
              borderRadius: "12px",
              border: `1px solid ${tokens.border}`,
              boxShadow: "0 8px 28px rgba(20,48,45,0.14)",
            },
          },
        }}
      >
        <MenuItem
          sx={menuItemSx}
          onClick={() => {
            if (menu) onManageStock?.(menu.food);
            closeMenu();
          }}
        >
          <Inventory2OutlinedIcon
            sx={{ fontSize: 18, color: tokens.textMuted }}
          />
          مدیریت موجودی
        </MenuItem>

        <MenuItem
          sx={menuItemSx}
          onClick={() => {
            if (menu) onEditFood?.(menu.food);
            closeMenu();
          }}
        >
          <EditOutlinedIcon sx={{ fontSize: 18, color: tokens.textMuted }} />
          ویرایش محصول
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default FoodBox;
