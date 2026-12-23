import { Box, IconButton, LinearProgress, Typography } from "@mui/material";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { alpha } from "@mui/material/styles";
import { formatPrice, tokens } from "../../ui/tokens";
import { formatNumber, clamp } from "../../utils/settlement.helpers";

interface SettlementHeaderProps {
  tableId: number | null;
  totalPaid: number;
  grandTotal: number;
  paidPercent: number;
  onClose: () => void;
}

const SettlementHeader = ({
  tableId,
  totalPaid,
  grandTotal,
  paidPercent,
  onClose,
}: SettlementHeaderProps) => {
  return (
    <Box sx={{ px: { xs: 2, md: 3 }, pt: 2, pb: 1.5 }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: "14px",
              display: "grid",
              placeItems: "center",
              bgcolor: tokens.ink,
              color: "common.white",
            }}
          >
            <ReceiptLongOutlinedIcon />
          </Box>

          <Box>
            <Typography sx={{ fontWeight: 900, fontSize: 17 }}>
              تسویه حساب میز {tableId != null ? formatNumber(tableId) : "—"}
            </Typography>

            <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
              محصولات را بین فاکتورها تقسیم و جداگانه پرداخت کنید
            </Typography>
          </Box>
        </Box>

        <IconButton
          onClick={onClose}
          size="small"
          aria-label="بستن"
          sx={{
            bgcolor: alpha(tokens.ink, 0.06),
            transition: "transform .12s ease",
            "&:active": { transform: "scale(0.95)" },
          }}
        >
          <CloseRoundedIcon />
        </IconButton>
      </Box>

      <Box sx={{ mt: 2 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            mb: 0.75,
          }}
        >
          <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
            {formatPrice(totalPaid)} از {formatPrice(grandTotal)} پرداخت شده
          </Typography>

          <Typography sx={{ fontSize: 11, fontWeight: 800 }}>
            {formatNumber(paidPercent)}٪
          </Typography>
        </Box>

        <LinearProgress
          variant="determinate"
          value={clamp(paidPercent, 0, 100)}
          sx={{
            height: 6,
            borderRadius: 999,
            bgcolor: alpha(tokens.ink, 0.08),
            "& .MuiLinearProgress-bar": {
              borderRadius: 999,
              bgcolor: tokens.free,
              transition: "transform .5s cubic-bezier(.2,.8,.2,1)",
            },
          }}
        />
      </Box>
    </Box>
  );
};

export default SettlementHeader;
