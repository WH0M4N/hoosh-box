import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import CreditCardRoundedIcon from "@mui/icons-material/CreditCardRounded";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import { alpha } from "@mui/material/styles";
import type { PaymentMethod } from "../../types/settlement";
import { tokens, formatPrice } from "../../ui/tokens";

interface PaymentDialogProps {
  open: boolean;
  title?: string;
  remaining: number;
  onClose: () => void;
  onConfirm: (payment: { amount: number; method: PaymentMethod }) => void;
}

const PaymentDialog = ({
  open,
  title = "ثبت پرداخت",
  remaining,
  onClose,
  onConfirm,
}: PaymentDialogProps) => {
  const [method, setMethod] = useState<PaymentMethod>("card");

  useEffect(() => {
    if (open) {
      setMethod("card");
    }
  }, [open]);

  const handleConfirm = () => {
    if (remaining <= 0) return;

    onConfirm({
      amount: remaining,
      method,
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      slotProps={{
        paper: {
          sx: {
            direction: "rtl",
            borderRadius: "20px",
            backgroundImage: "none",
            fontVariantNumeric: "tabular-nums",
          },
        },
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Typography sx={{ fontSize: 17, fontWeight: 800 }}>{title}</Typography>
      </DialogTitle>

      <DialogContent>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2.5,
            pt: 1,
          }}
        >
          {/* Remaining amount */}
          <Box
            sx={{
              p: 2,
              borderRadius: "14px",
              bgcolor: alpha(tokens.ink, 0.045),
              display: "flex",
              flexDirection: "column",
              gap: 0.75,
            }}
          >
            <Typography
              sx={{
                fontSize: 12,
                fontWeight: 600,
                color: "text.secondary",
              }}
            >
              مبلغ قابل پرداخت
            </Typography>

            <Typography
              sx={{
                fontSize: 23,
                fontWeight: 900,
                color: tokens.ink,
              }}
            >
              {formatPrice(remaining)}
            </Typography>
          </Box>

          {/* Payment method */}
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <Typography
              sx={{
                fontSize: 13,
                fontWeight: 800,
              }}
            >
              روش پرداخت
            </Typography>

            <ToggleButtonGroup
              exclusive
              fullWidth
              value={method}
              onChange={(_, value: PaymentMethod | null) => {
                if (value) setMethod(value);
              }}
              sx={{
                gap: 1,
                "& .MuiToggleButton-root": {
                  borderRadius: "12px !important",
                  border: `1px solid ${alpha(tokens.ink, 0.12)} !important`,
                  py: 1.5,
                  gap: 1,
                  fontWeight: 700,
                  fontSize: 13,
                  color: "text.secondary",
                  transition: "all 160ms ease",
                  "&.Mui-selected": {
                    bgcolor: alpha(tokens.ink, 0.08),
                    color: tokens.ink,
                    borderColor: `${tokens.ink} !important`,
                    "&:hover": {
                      bgcolor: alpha(tokens.ink, 0.12),
                    },
                  },
                },
              }}
            >
              <ToggleButton value="card">
                <CreditCardRoundedIcon sx={{ fontSize: 20 }} />
                کارت به کارت
              </ToggleButton>

              <ToggleButton value="cash">
                <PaymentsOutlinedIcon sx={{ fontSize: 20 }} />
                نقدی
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          px: 3,
          pb: 2.5,
          pt: 1.5,
          gap: 1,
        }}
      >
        <Button
          color="inherit"
          onClick={onClose}
          sx={{
            borderRadius: "10px",
            fontWeight: 700,
          }}
        >
          انصراف
        </Button>

        <Button
          variant="contained"
          onClick={handleConfirm}
          disabled={remaining <= 0}
          sx={{
            borderRadius: "10px",
            px: 3,
            fontWeight: 800,
            boxShadow: "none",
            bgcolor: tokens.ink,
            "&:hover": {
              bgcolor: tokens.ink,
              boxShadow: "none",
            },
          }}
        >
          ثبت پرداخت
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PaymentDialog;
