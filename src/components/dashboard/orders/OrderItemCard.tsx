import {
  Box,
  Stack,
  Typography,
  Tooltip,
  IconButton,
  Collapse,
  TextField,
} from "@mui/material";
import { useState } from "react";
import { tokens, calm, formatPrice, focusRing, fa } from "../../../ui/tokens";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import type { OrderItem } from "../../../types/orders";

interface OrderItemCardProps {
  item: OrderItem;
  onQuantityChange: (foodId: number, quantity: number) => void;
  onDescriptionChange: (foodId: number, description: string) => void;
  onRemoveItem: (foodId: number) => void;
}

const OrderItemCard = ({
  item,
  onQuantityChange,
  onDescriptionChange,
  onRemoveItem,
}: OrderItemCardProps) => {
  const [showDescription, setShowDescription] = useState(
    Boolean(item.description),
  );

  const iconBtn = {
    width: 30,
    height: 30,
    borderRadius: "9px",
    ...focusRing,
  };

  return (
    <Box
      sx={{
        minWidth: 0,
        p: 1.25,
        borderRadius: "14px",
        bgcolor: tokens.surface,
        border: `1px solid ${tokens.border}`,
        boxShadow: "0 1px 2px rgba(20,48,45,0.06)",
        transition: "border-color 150ms ease, box-shadow 150ms ease",
        "&:hover": {
          borderColor: tokens.brand,
          boxShadow: "0 4px 12px rgba(20,48,45,0.10)",
        },
        ...calm,
      }}
    >
      <Stack
        direction="row"
        sx={{
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 0.5,
        }}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            sx={{
              fontSize: 14.5,
              fontWeight: 800,
              color: tokens.text,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {item.name}
          </Typography>
          <Typography sx={{ fontSize: 12, color: tokens.textMuted }}>
            {formatPrice(item.unitPrice)}
          </Typography>
        </Box>

        <Stack direction="row" sx={{ gap: 0.25 }}>
          <Tooltip title="توضیحات">
            <IconButton
              size="small"
              aria-label="توضیحات"
              aria-pressed={showDescription}
              onClick={() => setShowDescription((previous) => !previous)}
              sx={{
                ...iconBtn,
                color: showDescription ? tokens.brand : tokens.textMuted,
                bgcolor: showDescription ? tokens.brandSoft : "transparent",
              }}
            >
              <EditNoteOutlinedIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Tooltip>

          <Tooltip title="حذف محصول">
            <IconButton
              size="small"
              aria-label="حذف محصول"
              onClick={() => onRemoveItem(item.foodId)}
              sx={{
                ...iconBtn,
                color: tokens.busy,
                "&:hover": { bgcolor: tokens.busySoft },
              }}
            >
              <DeleteOutlinedIcon sx={{ fontSize: 19 }} />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>

      <Stack
        direction="row"
        sx={{ alignItems: "center", justifyContent: "space-between", mt: 1 }}
      >
        <Stack
          direction="row"
          sx={{
            alignItems: "center",
            gap: 0.25,
            p: 0.35,
            borderRadius: "11px",
            bgcolor: tokens.brandSoft,
          }}
        >
          <IconButton
            size="small"
            aria-label="کم کردن"
            disabled={item.quantity <= 1}
            onClick={() => onQuantityChange(item.foodId, item.quantity - 1)}
            sx={{
              width: 28,
              height: 28,
              borderRadius: "8px",
              color: tokens.brand,
              "&.Mui-disabled": { color: "rgba(23,79,74,0.3)" },
              ...focusRing,
            }}
          >
            <RemoveRoundedIcon sx={{ fontSize: 18 }} />
          </IconButton>

          <Typography
            sx={{
              minWidth: 26,
              textAlign: "center",
              fontWeight: 800,
              fontSize: 14,
              color: tokens.text,
            }}
          >
            {fa(item.quantity)}
          </Typography>

          <IconButton
            size="small"
            aria-label="اضافه کردن"
            onClick={() => onQuantityChange(item.foodId, item.quantity + 1)}
            sx={{
              width: 28,
              height: 28,
              borderRadius: "8px",
              color: "common.white",
              bgcolor: tokens.brand,
              "&:hover": { bgcolor: tokens.ink },
              ...focusRing,
            }}
          >
            <AddRoundedIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Stack>

        <Typography
          sx={{
            fontWeight: 900,
            fontSize: 14.5,
            color: tokens.text,
            whiteSpace: "nowrap",
          }}
        >
          {formatPrice(item.unitPrice * item.quantity)}
        </Typography>
      </Stack>

      <Collapse in={showDescription} unmountOnExit>
        <TextField
          fullWidth
          size="small"
          multiline
          maxRows={2}
          value={item.description}
          placeholder="توضیحات سفارش، مثلاً بدون شکر"
          onChange={(event) =>
            onDescriptionChange(item.foodId, event.target.value)
          }
          sx={{
            mt: 1,
            "& .MuiOutlinedInput-root": {
              bgcolor: "#F6F9F8",
              fontSize: 12.5,
              borderRadius: "10px",
              py: 0.5,
            },
          }}
        />
      </Collapse>
    </Box>
  );
};

export default OrderItemCard;
