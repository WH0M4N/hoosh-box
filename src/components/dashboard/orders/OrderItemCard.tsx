import {
  Box,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { tokens, formatPrice, focusRing, fa } from "../../../ui/tokens";
import type { OrderItem } from "../../../types/orders";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";

interface Props {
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
}: Props) => {
  const iconButtonSx = {
    width: 29,
    height: 29,
    borderRadius: "9px",
    ...focusRing,
  };

  return (
    <Box
      sx={{
        borderBottom: `1px solid ${tokens.border}`,
        "&:last-child": {
          borderBottom: "none",
        },
      }}
    >
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "minmax(120px, 1fr) 110px 130px 130px 38px",
          alignItems: "center",
          gap: 1,
          px: 1.5,
          py: 1.25,
          minHeight: 62,
          transition: "background-color 150ms ease",
          "&:hover": {
            bgcolor: "rgba(23,79,74,0.025)",
          },
        }}
      >
        {/* Product name + description */}
        <Stack
          direction="row"
          sx={{
            minWidth: 0,
            alignItems: "center",
            gap: 1,
            direction: "ltr",
            justifyContent: "space-between",
          }}
        >
          {/* Existing action icons — keep them here */}
          <TextField
            size="small"
            value={item.description}
            placeholder="توضیحات..."
            onChange={(event) =>
              onDescriptionChange(item.foodId, event.target.value)
            }
            slotProps={{
              htmlInput: {
                "aria-label": `توضیحات ${item.name}`,
              },
            }}
            sx={{
              width: 112,
              flexShrink: 0,
              "& .MuiOutlinedInput-root": {
                height: 30,
                borderRadius: "7px",
                bgcolor: "#F8FAF9",
                fontSize: 10.5,
                "& fieldset": {
                  border: "1.5px solid #9EAEA7",
                },
                "&:hover fieldset": {
                  borderColor: "#718F83",
                },
                "&.Mui-focused fieldset": {
                  borderColor: tokens.brand,
                  borderWidth: "1.5px",
                },
              },
              "& input": {
                px: 1,
                py: 0.5,
              },
            }}
          />

          {/* Existing product name */}
          <Typography
            sx={{
              minWidth: 0,
              fontSize: 13,
              fontWeight: 800,
              color: tokens.text,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {item.name}
          </Typography>
        </Stack>

        {/* Quantity */}
        <Stack
          direction="row"
          sx={{
            justifyContent: "center",
            alignItems: "center",
            gap: 0.25,
          }}
        >
          <IconButton
            size="small"
            aria-label="کم کردن تعداد"
            disabled={item.quantity <= 1}
            onClick={() => onQuantityChange(item.foodId, item.quantity - 1)}
            sx={{
              ...iconButtonSx,
              color: tokens.brand,
              "&.Mui-disabled": {
                color: "rgba(23,79,74,0.3)",
              },
            }}
          >
            <RemoveRoundedIcon sx={{ fontSize: 17 }} />
          </IconButton>

          <Typography
            sx={{
              minWidth: 24,
              textAlign: "center",
              fontSize: 13,
              fontWeight: 800,
              color: tokens.text,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {fa(item.quantity)}
          </Typography>

          <IconButton
            size="small"
            aria-label="افزودن تعداد"
            onClick={() => onQuantityChange(item.foodId, item.quantity + 1)}
            sx={{
              ...iconButtonSx,
              color: "common.white",
              bgcolor: tokens.brand,
              "&:hover": {
                bgcolor: tokens.ink,
              },
            }}
          >
            <AddRoundedIcon sx={{ fontSize: 17 }} />
          </IconButton>
        </Stack>

        {/* Unit price */}
        <Typography
          sx={{
            textAlign: "center",
            fontSize: 12.5,
            color: tokens.textMuted,
            whiteSpace: "nowrap",
          }}
        >
          {formatPrice(item.unitPrice)}
        </Typography>

        {/* Total price */}
        <Typography
          sx={{
            textAlign: "center",
            fontSize: 13,
            fontWeight: 800,
            color: tokens.text,
            whiteSpace: "nowrap",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {formatPrice(item.unitPrice * item.quantity)}
        </Typography>

        {/* Remove */}
        <Stack direction="row" sx={{ justifyContent: "center" }}>
          <Tooltip title="حذف محصول">
            <IconButton
              size="small"
              aria-label="حذف محصول"
              onClick={() => onRemoveItem(item.foodId)}
              sx={{
                ...iconButtonSx,
                color: tokens.textMuted,
                "&:hover": {
                  color: tokens.busy,
                  bgcolor: tokens.busySoft,
                },
              }}
            >
              <DeleteOutlinedIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>
    </Box>
  );
};

export default OrderItemCard;
