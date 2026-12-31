import {
  Box,
  Button,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";
import { focusRing, formatPrice, tokens } from "../../../../ui/tokens";

interface Props {
  total: number;
  isValid: boolean;
  onReset: () => void;
  onClose: () => void;
  onSave: () => void;
}

const CustomizationDialogFooter = ({
  total,
  isValid,
  onReset,
  onClose,
  onSave,
}: Props) => (
  <Stack
    direction="row"
    sx={{
      alignItems: "center",
      flexWrap: "wrap",
      gap: 1,
      px: 2.5,
      py: 1.5,
      borderTop: `1px solid ${tokens.border}`,
      bgcolor: tokens.surface,
    }}
  >
    <Box sx={{ marginInlineEnd: "auto" }}>
      <Typography sx={{ fontSize: 12, color: tokens.textMuted }}>
        جمع این قلم
      </Typography>

      <Typography
        sx={{
          fontSize: 15,
          fontWeight: 800,
          color: tokens.text,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {formatPrice(total)}
      </Typography>
    </Box>

    <Tooltip title="بازگشت به دستور اصلی" arrow>
      <IconButton
        aria-label="بازگشت به دستور اصلی"
        onClick={onReset}
        sx={{
          width: 40,
          height: 40,
          color: tokens.textMuted,
          border: `1px solid ${tokens.border}`,
          borderRadius: "10px",
          "&:hover": {
            color: tokens.brand,
            bgcolor: tokens.brandSoft,
            borderColor: tokens.brand,
          },
          ...focusRing,
        }}
      >
        <RestartAltRoundedIcon sx={{ fontSize: 20 }} />
      </IconButton>
    </Tooltip>

    <Button
      color="inherit"
      onClick={onClose}
      sx={{
        minHeight: 40,
        fontWeight: 700,
        color: tokens.textMuted,
      }}
    >
      انصراف
    </Button>

    <Button
      variant="contained"
      disableElevation
      disabled={!isValid}
      onClick={onSave}
      sx={{
        minWidth: 130,
        minHeight: 44,
        borderRadius: "10px",
        fontWeight: 800,
      }}
    >
      ثبت تغییرات
    </Button>
  </Stack>
);

export default CustomizationDialogFooter;
