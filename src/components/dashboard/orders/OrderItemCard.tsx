import {
  Box,
  ButtonBase,
  IconButton,
  InputBase,
  Typography,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import EditNoteRoundedIcon from "@mui/icons-material/EditNoteRounded";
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

const stepSx = {
  width: 30,
  height: 30,
  borderRadius: 0,
  color: tokens.text,
  "&:hover": { color: tokens.brand, bgcolor: tokens.brandSoft },
  ...focusRing,
};
const priceSx = {
  textAlign: "center",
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
  const customizable = food ? isFoodCustomizable(food) : false;

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns:
          "minmax(100px, 1fr) minmax(180px, 230px) 96px 84px 96px 32px",
        alignItems: "center",
        columnGap: 1,
        px: 1.5,
        py: 0.75,
        borderBottom: `1px solid ${tokens.border}`,
        "&:last-child": { borderBottom: "none" },
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{ fontSize: 13.5, fontWeight: 800, color: tokens.text }}
        >
          {item.name}
        </Typography>
        {summary.length > 0 && (
          <Typography
            noWrap
            title={summary.join("، ")}
            sx={{ fontSize: 11, fontWeight: 700, color: tokens.busy }}
          >
            {summary.join("، ")}
          </Typography>
        )}
      </Box>

      {/* Note and ingredients */}
      <Box
        sx={{
          display: "flex",
          alignItems: "stretch",
          height: 32,
          minWidth: 0,
          border: `1px solid ${tokens.border}`,
          borderRadius: "10px",
          overflow: "hidden",
          "&:focus-within": { borderColor: tokens.brand },
        }}
      >
        <InputBase
          value={item.description}
          placeholder="توضیحات..."
          onChange={(event) => onDescriptionChange(item.id, event.target.value)}
          startAdornment={
            <EditNoteRoundedIcon
              sx={{
                fontSize: 18,
                color: tokens.textMuted,
                marginInlineEnd: 0.75,
              }}
            />
          }
          inputProps={{ "aria-label": `توضیحات ${item.name}` }}
          sx={{
            flex: 1,
            minWidth: 0,
            px: 1,
            fontSize: 11.5,
            color: tokens.text,
          }}
        />
        {customizable && (
          <ButtonBase
            // aria-label={`تغییر مواد ${item.name}`}
            onClick={() => onCustomize(item.id)}
            sx={{
              flexShrink: 0,
              gap: 0.5,
              px: 1,
              fontFamily: "inherit",
              fontSize: 11.5,
              fontWeight: 800,
              color: tokens.brand,
              bgcolor: tokens.brandSoft,
              borderInlineStart: `1px solid ${tokens.border}`,
              ...focusRing,
            }}
          >
            <TuneRoundedIcon sx={{ fontSize: 16 }} />
            <Typography variant="caption">جزییات</Typography>
          </ButtonBase>
        )}
      </Box>

      <Box
        sx={{
          justifySelf: "center",
          display: "flex",
          alignItems: "center",
          border: `1px solid ${tokens.border}`,
          borderRadius: "10px",
          overflow: "hidden",
        }}
      >
        <IconButton
          aria-label="کم کردن تعداد"
          disabled={item.quantity <= 1}
          onClick={() => onQuantityChange(item.id, item.quantity - 1)}
          sx={stepSx}
        >
          <RemoveRoundedIcon sx={{ fontSize: 16 }} />
        </IconButton>
        <Typography
          sx={{
            minWidth: 30,
            textAlign: "center",
            fontSize: 14,
            fontWeight: 800,
          }}
        >
          {fa(item.quantity)}
        </Typography>
        <IconButton
          aria-label="افزودن تعداد"
          onClick={() => onQuantityChange(item.id, item.quantity + 1)}
          sx={stepSx}
        >
          <AddRoundedIcon sx={{ fontSize: 16 }} />
        </IconButton>
      </Box>

      <Typography sx={{ ...priceSx, fontSize: 12, color: tokens.textMuted }}>
        {formatPrice(item.unitPrice)}
      </Typography>
      <Typography
        sx={{ ...priceSx, fontSize: 13.5, fontWeight: 900, color: tokens.text }}
      >
        {formatPrice(item.unitPrice * item.quantity)}
      </Typography>

      <IconButton
        aria-label={`حذف ${item.name}`}
        onClick={() => onRemoveItem(item.id)}
        sx={{
          width: 32,
          height: 32,
          color: tokens.textMuted,
          "&:hover": { color: tokens.busy, bgcolor: tokens.busySoft },
          ...focusRing,
        }}
      >
        <DeleteOutlinedIcon sx={{ fontSize: 18 }} />
      </IconButton>
    </Box>
  );
};

export default OrderItemCard;
