import {
  Box,
  Button,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import { tokens, formatPrice, focusRing, fa } from "../../../ui/tokens";
import type { OrderItem } from "../../../types/orders";
import type { Food } from "../../../shared/types/Category";
import {
  getCustomizationSummary,
  isFoodCustomizable,
} from "../../../utils/foodCustomization";

interface Props {
  item: OrderItem;
  food?: Food;
  onCustomize: (itemId: string) => void;
  onQuantityChange: (itemId: string, quantity: number) => void;
  onDescriptionChange: (itemId: string, description: string) => void;
  onRemoveItem: (itemId: string) => void;
}

const buttonSx = { width: 30, height: 30, borderRadius: "9px", ...focusRing };
const priceSx = {
  textAlign: "center",
  fontSize: 12.5,
  whiteSpace: "nowrap",
  fontVariantNumeric: "tabular-nums",
};

const OrderItemCard = ({
  item,
  food,
  onCustomize,
  onQuantityChange,
  onDescriptionChange,
  onRemoveItem,
}: Props) => {
  const summary = food ? getCustomizationSummary(food, item.customization) : [];

  return (
    <Box
      sx={{
        display: "grid",
        // Keep in step with gridColumns in OrdersGrid
        gridTemplateColumns: "minmax(140px, 1fr) 96px 96px 104px 32px",
        alignItems: "center",
        gap: 1,
        px: 1.5,
        py: 1.25,
        borderBottom: `1px solid ${tokens.border}`,
        "&:last-child": { borderBottom: "none" },
      }}
    >
      <Stack sx={{ minWidth: 0, gap: 0.5, alignItems: "flex-start" }}>
        <Typography
          sx={{ fontSize: 13.5, fontWeight: 800, color: tokens.text }}
        >
          {item.name}
        </Typography>

        {summary.length > 0 && (
          <Typography
            sx={{ fontSize: 11.5, fontWeight: 700, color: tokens.busy }}
          >
            {summary.join("، ")}
          </Typography>
        )}

        {food && isFoodCustomizable(food) && (
          <Button
            size="small"
            variant="outlined"
            aria-label={`تغییر مواد ${item.name}`}
            onClick={() => onCustomize(item.id)}
            sx={{
              gap: 0.5,
              borderRadius: "8px",
              fontSize: 11.5,
              fontWeight: 800,
            }}
          >
            <TuneRoundedIcon sx={{ fontSize: 16 }} />
            تغییر مواد
          </Button>
        )}

        <TextField
          size="small"
          fullWidth
          variant="standard"
          value={item.description}
          placeholder="توضیحات..."
          onChange={(event) => onDescriptionChange(item.id, event.target.value)}
          slotProps={{ htmlInput: { "aria-label": `توضیحات ${item.name}` } }}
          sx={{ "& input": { fontSize: 11.5 } }}
        />
      </Stack>

      <Stack
        direction="row"
        sx={{ justifyContent: "center", alignItems: "center" }}
      >
        <IconButton
          aria-label="کم کردن تعداد"
          disabled={item.quantity <= 1}
          onClick={() => onQuantityChange(item.id, item.quantity - 1)}
          sx={{ ...buttonSx, color: tokens.brand }}
        >
          <RemoveRoundedIcon sx={{ fontSize: 17 }} />
        </IconButton>
        <Typography
          sx={{
            minWidth: 28,
            textAlign: "center",
            fontSize: 13.5,
            fontWeight: 800,
          }}
        >
          {fa(item.quantity)}
        </Typography>
        <IconButton
          aria-label="افزودن تعداد"
          onClick={() => onQuantityChange(item.id, item.quantity + 1)}
          sx={{
            ...buttonSx,
            color: "common.white",
            bgcolor: tokens.brand,
            "&:hover": { bgcolor: tokens.ink },
          }}
        >
          <AddRoundedIcon sx={{ fontSize: 17 }} />
        </IconButton>
      </Stack>

      <Typography sx={{ ...priceSx, color: tokens.textMuted }}>
        {formatPrice(item.unitPrice)}
      </Typography>
      <Typography sx={{ ...priceSx, color: tokens.text, fontWeight: 800 }}>
        {formatPrice(item.unitPrice * item.quantity)}
      </Typography>

      <IconButton
        aria-label={`حذف ${item.name}`}
        onClick={() => onRemoveItem(item.id)}
        sx={{
          ...buttonSx,
          color: tokens.textMuted,
          "&:hover": { color: tokens.busy, bgcolor: tokens.busySoft },
        }}
      >
        <DeleteOutlinedIcon sx={{ fontSize: 18 }} />
      </IconButton>
    </Box>
  );
};

export default OrderItemCard;
