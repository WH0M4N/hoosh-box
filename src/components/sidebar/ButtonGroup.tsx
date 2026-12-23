import { Box, Button, IconButton, Stack, Tooltip } from "@mui/material";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import SafetyDividerIcon from "@mui/icons-material/SafetyDivider";
import { calm, focusRing, tokens } from "../../ui/tokens";

interface Props {
  onOpenPayment: () => void;
  onOpenSplit: () => void;
}

const ghost = {
  minHeight: 42,
  borderRadius: "12px",
  color: "rgba(255,255,255,0.9)",
  bgcolor: "rgba(255,255,255,0.07)",
  border: "1px solid rgba(255,255,255,0.12)",
  fontSize: 12.5,
  fontWeight: 600,
  whiteSpace: "nowrap" as const,
  "& .MuiButton-startIcon": {
    ml: 0.75,
    mr: 0,
    mb: 0.4,
    display: "flex",
    alignItems: "center",
    "& svg": { fontSize: 24 },
  },
  "&:hover": {
    bgcolor: "rgba(255,255,255,0.15)",
  },
  ...focusRing,
  ...calm,
} as const;

const ButtonGroup = ({ onOpenPayment, onOpenSplit }: Props) => (
  <Box sx={{ flexShrink: 0 }}>
    <Stack spacing={1}>
      <Stack direction="row" sx={{ gap: 1 }}>
        <Tooltip title="بستن پنل">
          <IconButton
            aria-label="بستن پنل"
            sx={{
              ...ghost,
              width: 42,
              minWidth: 42,
              p: 0,
            }}
          >
            <ChevronLeftIcon sx={{ rotate: "180deg" }} />
          </IconButton>
        </Tooltip>

        <Button
          fullWidth
          startIcon={<SafetyDividerIcon fontSize="large" />}
          sx={ghost}
          onClick={onOpenSplit}
        >
          تفکیک فیش ها
        </Button>

        <Button fullWidth startIcon={<PrintOutlinedIcon />} sx={ghost}>
          چاپ
        </Button>
      </Stack>

      <Button
        fullWidth
        variant="contained"
        startIcon={<PaymentsOutlinedIcon />}
        onClick={onOpenPayment}
        sx={{
          minHeight: 52,
          borderRadius: "14px",
          fontSize: 16,
          fontWeight: 800,
          color: tokens.accentInk,
          bgcolor: tokens.accent,
          boxShadow: "0 6px 16px rgba(213,164,76,0.35)",
          "& .MuiButton-startIcon": {
            ml: 1,
            mr: 0,
          },
          "&:hover": {
            bgcolor: tokens.accentHover,
            boxShadow: "0 8px 20px rgba(213,164,76,0.45)",
          },
          "&:active": {
            transform: "scale(0.985)",
          },
          ...focusRing,
          ...calm,
        }}
      >
        تسویه
      </Button>
    </Stack>
  </Box>
);

export default ButtonGroup;
