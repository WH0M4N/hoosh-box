import { useEffect, useState } from "react";

import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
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
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("card");

  useEffect(() => {
    if (open) {
      setAmount(String(Math.round(remaining)));
      setMethod("card");
    } else {
      setAmount("");
    }
  }, [open, remaining]);

  const numericAmount = Math.round(Number(amount));

  const error = (() => {
    if (!amount) return "";

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return "مبلغ معتبر وارد کنید.";
    }

    if (numericAmount > remaining) {
      return "مبلغ بیشتر از مانده فاکتور است.";
    }

    return "";
  })();

  const invalid = !amount || !!error || numericAmount <= 0;

  const handleConfirm = () => {
    if (invalid) return;

    onConfirm({
      amount: numericAmount,
      method,
    });

    setAmount("");
  };

  const handleClose = () => {
    setAmount("");
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="xs"
      slotProps={{
        paper: {
          sx: {
            direction: "rtl",
            borderRadius: "22px",
            backgroundImage: "none",
            fontVariantNumeric: "tabular-nums",
          },
        },
      }}
    >
      <DialogTitle component="div" sx={{ pb: 1 }}>
        <Typography sx={{ fontSize: 17, fontWeight: 900 }}>{title}</Typography>
      </DialogTitle>

      <DialogContent>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            pt: 0.5,
          }}
        >
          <Box
            sx={{
              p: 1.5,
              borderRadius: "14px",
              bgcolor: alpha(tokens.ink, 0.05),
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
            }}
          >
            <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
              مانده فاکتور
            </Typography>

            <Typography sx={{ fontSize: 16, fontWeight: 900 }}>
              {formatPrice(remaining)}
            </Typography>
          </Box>

          <Box>
            <TextField
              autoFocus
              fullWidth
              size="small"
              type="number"
              label="مبلغ پرداخت (تومان)"
              value={amount}
              error={!!error}
              helperText={error || " "}
              onChange={(event) => setAmount(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !invalid) {
                  handleConfirm();
                }
              }}
              slotProps={{
                htmlInput: {
                  min: 1,
                },
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                },
              }}
            />

            <Box sx={{ display: "flex", gap: 0.75, mt: 0.5 }}>
              <Chip
                size="small"
                clickable
                label="کل مانده"
                onClick={() => setAmount(String(Math.round(remaining)))}
                sx={{ fontWeight: 700 }}
              />

              <Chip
                size="small"
                clickable
                label="نصف مانده"
                onClick={() => setAmount(String(Math.round(remaining / 2)))}
                sx={{ fontWeight: 700 }}
              />
            </Box>
          </Box>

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
                border: `1px solid ${alpha(tokens.ink, 0.1)} !important`,
                py: 1.1,
                gap: 0.75,
                fontWeight: 700,
                fontSize: 13,
                color: "text.primary",
                "&.Mui-selected": {
                  bgcolor: tokens.ink,
                  color: "common.white",
                  borderColor: `${tokens.ink} !important`,
                  "&:hover": {
                    bgcolor: tokens.ink,
                  },
                },
              },
            }}
          >
            <ToggleButton value="card">
              <CreditCardRoundedIcon sx={{ fontSize: 18 }} />
              کارت
            </ToggleButton>

            <ToggleButton value="cash">
              <PaymentsOutlinedIcon sx={{ fontSize: 18 }} />
              نقدی
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, pt: 1 }}>
        <Button
          color="inherit"
          onClick={handleClose}
          sx={{ borderRadius: "12px", fontWeight: 700 }}
        >
          انصراف
        </Button>

        <Button
          variant="contained"
          onClick={handleConfirm}
          disabled={invalid}
          sx={{
            borderRadius: "12px",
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
