import { useEffect, useMemo, useState } from "react";
import {
  alpha,
  Box,
  Button,
  ButtonBase,
  Chip,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  LinearProgress,
  MenuItem,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import CreditCardRoundedIcon from "@mui/icons-material/CreditCardRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import type { OrderDiscount, OrderItem } from "../../types/orders";
import { tokens } from "../../ui/tokens";

type SettlementMode = "settle" | "split";
type DiscountType = "amount" | "percent";
type PaymentMethod = "cash" | "card";
type BillStatus = "unpaid" | "partial" | "settled";

interface Payment {
  id: number;
  amount: number;
  method: PaymentMethod;
}

interface Bill {
  id: number;
  name: string;
  allocations: Record<number, number>;
  discount: OrderDiscount;
  payments: Payment[];
}

interface Props {
  open: boolean;
  mode: SettlementMode;
  tableId: number | null;
  items: OrderItem[];
  orderDiscount: OrderDiscount;
  onOrderDiscountChange?: (discount: OrderDiscount) => void;
  onClose: () => void;
}

const formatPrice = (value: number) =>
  `${Math.round(value).toLocaleString("fa-IR")} تومان`;

const formatNumber = (value: number) => value.toLocaleString("fa-IR");

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const emptyDiscount: OrderDiscount = {
  type: "amount",
  value: 0,
};

const methodLabel: Record<PaymentMethod, string> = {
  card: "کارت",
  cash: "نقدی",
};

const createBill = (
  id: number,
  allocations: Record<number, number> = {},
): Bill => ({
  id,
  name: "",
  allocations,
  discount: { ...emptyDiscount },
  payments: [],
});

/* ------------------------------------------------------------------ */
/* Small presentational helpers                                        */
/* ------------------------------------------------------------------ */

const Panel = ({
  children,
  sx,
}: {
  children: React.ReactNode;
  sx?: object;
}) => (
  <Box
    sx={{
      p: 2,
      bgcolor: "background.paper",
      border: `1px solid ${tokens.border}`,
      borderRadius: "18px",
      ...sx,
    }}
  >
    {children}
  </Box>
);

const SectionTitle = ({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: React.ReactNode;
}) => (
  <Box
    sx={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 1,
      mb: 1.5,
    }}
  >
    <Box sx={{ minWidth: 0 }}>
      <Typography sx={{ fontWeight: 800, fontSize: 14 }}>{title}</Typography>
      {hint && (
        <Typography sx={{ fontSize: 11, color: "text.secondary", mt: 0.25 }}>
          {hint}
        </Typography>
      )}
    </Box>
    {action}
  </Box>
);

const Row = ({
  label,
  value,
  valueColor,
  muted = true,
}: {
  label: string;
  value: string;
  valueColor?: string;
  muted?: boolean;
}) => (
  <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
    <Typography
      sx={{ fontSize: 11, color: muted ? "text.secondary" : "text.primary" }}
    >
      {label}
    </Typography>
    <Typography sx={{ fontSize: 11, fontWeight: 600, color: valueColor }}>
      {value}
    </Typography>
  </Box>
);

const QuantityStepper = ({
  quantity,
  disableMinus,
  disablePlus,
  onMinus,
  onPlus,
}: {
  quantity: number;
  disableMinus: boolean;
  disablePlus: boolean;
  onMinus: () => void;
  onPlus: () => void;
}) => (
  <Box
    sx={{
      display: "inline-flex",
      alignItems: "center",
      borderRadius: "999px",
      bgcolor: alpha(tokens.ink, 0.06),
      p: "2px",
    }}
  >
    <IconButton
      size="small"
      disabled={disableMinus}
      onClick={onMinus}
      sx={{ width: 24, height: 24 }}
    >
      <RemoveRoundedIcon sx={{ fontSize: 15 }} />
    </IconButton>

    <Typography
      sx={{
        fontSize: 12,
        fontWeight: 800,
        minWidth: 22,
        textAlign: "center",
      }}
    >
      {formatNumber(quantity)}
    </Typography>

    <IconButton
      size="small"
      disabled={disablePlus}
      onClick={onPlus}
      sx={{
        width: 24,
        height: 24,
        bgcolor: disablePlus ? "transparent" : tokens.ink,
        color: "common.white",
        "&:hover": { bgcolor: tokens.ink },
        "&.Mui-disabled": { bgcolor: "transparent" },
      }}
    >
      <AddRoundedIcon sx={{ fontSize: 15 }} />
    </IconButton>
  </Box>
);

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

const SettlementDialog = ({
  open,
  mode,
  tableId,
  items,
  orderDiscount,
  onOrderDiscountChange,
  onClose,
}: Props) => {
  const [bills, setBills] = useState<Bill[]>([]);
  const [globalDiscount, setGlobalDiscount] =
    useState<OrderDiscount>(orderDiscount);

  const [taxRate, setTaxRate] = useState(0);
  const [orderOpen, setOrderOpen] = useState(false);

  const [paymentBillId, setPaymentBillId] = useState<number | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");

  // Initialize the dialog whenever a new settlement is opened.
  useEffect(() => {
    if (!open) return;

    const allItems = Object.fromEntries(
      items.map((item) => [item.foodId, item.quantity]),
    );

    setBills(
      mode === "split"
        ? [createBill(1), createBill(2)]
        : [createBill(1, allItems)],
    );

    setGlobalDiscount({ ...orderDiscount });
    setTaxRate(0);
    setOrderOpen(false);
    setPaymentBillId(null);
    setPaymentAmount("");
    setPaymentMethod("card");
  }, [open, mode, tableId]);

  const orderSubtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items],
  );

  const calculateDiscount = (subtotal: number, discount: OrderDiscount) => {
    if (discount.type === "percent") {
      return subtotal * (clamp(discount.value, 0, 100) / 100);
    }

    return clamp(discount.value, 0, subtotal);
  };

  const globalDiscountAmount = calculateDiscount(orderSubtotal, globalDiscount);

  const getBillSubtotal = (bill: Bill) =>
    items.reduce(
      (sum, item) =>
        sum + item.unitPrice * (bill.allocations[item.foodId] ?? 0),
      0,
    );

  const getBillGlobalDiscount = (bill: Bill) => {
    if (!orderSubtotal) return 0;

    // Only distribute the global discount across assigned products.
    return globalDiscountAmount * (getBillSubtotal(bill) / orderSubtotal);
  };

  const getBillDiscount = (bill: Bill) => {
    const base = Math.max(
      0,
      getBillSubtotal(bill) - getBillGlobalDiscount(bill),
    );

    return calculateDiscount(base, bill.discount);
  };

  const getBillTaxableAmount = (bill: Bill) =>
    Math.max(
      0,
      getBillSubtotal(bill) -
        getBillGlobalDiscount(bill) -
        getBillDiscount(bill),
    );

  const getBillTax = (bill: Bill) =>
    Math.round(getBillTaxableAmount(bill) * (taxRate / 100));

  const getBillTotal = (bill: Bill) =>
    getBillTaxableAmount(bill) + getBillTax(bill);

  const getPaidAmount = (bill: Bill) =>
    bill.payments.reduce((sum, payment) => sum + payment.amount, 0);

  const getRemaining = (bill: Bill) =>
    Math.max(0, getBillTotal(bill) - getPaidAmount(bill));

  const getStatus = (bill: Bill): BillStatus => {
    const paid = getPaidAmount(bill);

    if (paid > 0 && getRemaining(bill) === 0) return "settled";
    if (paid > 0) return "partial";
    return "unpaid";
  };

  const getUnassignedQuantity = (foodId: number) => {
    const item = items.find((entry) => entry.foodId === foodId);

    if (!item) return 0;

    const allocated = bills.reduce(
      (sum, bill) => sum + (bill.allocations[foodId] ?? 0),
      0,
    );

    return Math.max(0, item.quantity - allocated);
  };

  const updateBill = (billId: number, updater: (bill: Bill) => Bill) => {
    setBills((previous) =>
      previous.map((bill) => (bill.id === billId ? updater(bill) : bill)),
    );
  };

  const updateGlobalDiscount = (discount: OrderDiscount) => {
    setGlobalDiscount(discount);
    onOrderDiscountChange?.(discount);
  };

  const updateAllocation = (
    billId: number,
    foodId: number,
    direction: 1 | -1,
  ) => {
    const bill = bills.find((entry) => entry.id === billId);

    if (!bill || bill.payments.length > 0) return;

    if (direction === 1 && getUnassignedQuantity(foodId) < 1) {
      return;
    }

    updateBill(billId, (current) => ({
      ...current,
      allocations: {
        ...current.allocations,
        [foodId]: Math.max(0, (current.allocations[foodId] ?? 0) + direction),
      },
    }));
  };

  const addBill = () => {
    const nextId = Math.max(0, ...bills.map((bill) => bill.id)) + 1;

    setBills((previous) => [...previous, createBill(nextId)]);
  };

  const removeBill = (billId: number) => {
    const bill = bills.find((entry) => entry.id === billId);

    if (!bill || bill.payments.length > 0 || bills.length <= 1) {
      return;
    }

    setBills((previous) => previous.filter((entry) => entry.id !== billId));
  };

  const openPayment = (bill: Bill) => {
    setPaymentBillId(bill.id);
    setPaymentAmount(String(Math.round(getRemaining(bill))));
  };

  const closePayment = () => {
    setPaymentBillId(null);
    setPaymentAmount("");
  };

  const paymentBill = bills.find((entry) => entry.id === paymentBillId);
  const paymentBillIndex = bills.findIndex(
    (entry) => entry.id === paymentBillId,
  );
  const paymentBillRemaining = paymentBill ? getRemaining(paymentBill) : 0;
  const paymentAmountNumber = Math.round(Number(paymentAmount));

  const paymentError = (() => {
    if (!paymentAmount) return "";
    if (!Number.isFinite(paymentAmountNumber) || paymentAmountNumber <= 0) {
      return "مبلغ معتبر وارد کنید.";
    }
    if (paymentAmountNumber > paymentBillRemaining) {
      return "مبلغ بیشتر از مانده فاکتور است.";
    }
    return "";
  })();

  const paymentInvalid =
    !paymentAmount || !!paymentError || paymentAmountNumber <= 0;

  const addPayment = () => {
    const bill = bills.find((entry) => entry.id === paymentBillId);

    const amount = Math.round(Number(paymentAmount));

    if (
      !bill ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      amount > getRemaining(bill)
    ) {
      return;
    }

    updateBill(bill.id, (current) => ({
      ...current,
      payments: [
        ...current.payments,
        {
          id: Date.now(),
          amount,
          method: paymentMethod,
        },
      ],
    }));

    setPaymentBillId(null);
    setPaymentAmount("");
  };

  const totalAmount = bills.reduce((sum, bill) => sum + getBillTotal(bill), 0);

  const totalPaid = bills.reduce((sum, bill) => sum + getPaidAmount(bill), 0);

  const totalRemaining = Math.max(0, totalAmount - totalPaid);

  const hasUnassignedItems = items.some(
    (item) => getUnassignedQuantity(item.foodId) > 0,
  );

  const allItemsAssigned = !hasUnassignedItems;

  const allBillsPaid = bills.every((bill) => getRemaining(bill) === 0);

  const hasPayments = bills.some((bill) => bill.payments.length > 0);

  const canComplete = allItemsAssigned && allBillsPaid && totalAmount > 0;

  const paidPercent = totalAmount > 0 ? (totalPaid / totalAmount) * 100 : 0;

  const unassignedItems = items.filter(
    (item) => getUnassignedQuantity(item.foodId) > 0,
  );

  const getBillName = (bill: Bill, index: number) =>
    bill.name.trim() || `فاکتور ${formatNumber(index + 1)}`;

  const statusMeta: Record<
    BillStatus,
    { label: string; color: string; bg: string }
  > = {
    unpaid: {
      label: "پرداخت نشده",
      color: "text.secondary",
      bg: alpha(tokens.ink, 0.07),
    },
    partial: {
      label: "پرداخت ناقص",
      color: "warning.dark",
      bg: "rgba(237,108,2,0.12)",
    },
    settled: {
      label: "تسویه شد",
      color: "success.dark",
      bg: "rgba(46,125,50,0.12)",
    },
  };

  const compactFieldSx = {
    "& .MuiOutlinedInput-root": {
      borderRadius: "12px",
      fontSize: 13,
      bgcolor: alpha(tokens.ink, 0.03),
      "& fieldset": { borderColor: "transparent" },
      "&:hover fieldset": { borderColor: tokens.border },
      "&.Mui-focused fieldset": { borderColor: tokens.ink, borderWidth: 1 },
    },
    "& .MuiInputBase-input": {
      py: 1,
    },
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        fullWidth
        maxWidth="lg"
        slotProps={{
          paper: {
            sx: {
              direction: "rtl",
              borderRadius: { xs: 0, md: "26px" },
              bgcolor: tokens.canvas,
              backgroundImage: "none",
              height: { xs: "100%", md: "min(860px, 94dvh)" },
              maxHeight: "94dvh",
              overflow: "hidden",
            },
          },
        }}
      >
        {/* Header */}
        <DialogTitle
          component="div"
          sx={{
            px: { xs: 2, md: 3 },
            pt: 2,
            pb: 1.5,
          }}
        >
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
                  {mode === "split"
                    ? "محصولات را بین فاکتورها تقسیم و جداگانه پرداخت کنید"
                    : "مرور فاکتور و ثبت پرداخت"}
                </Typography>
              </Box>
            </Box>

            <IconButton
              onClick={onClose}
              size="small"
              sx={{ bgcolor: alpha(tokens.ink, 0.06) }}
            >
              <CloseRoundedIcon />
            </IconButton>
          </Box>

          {/* Overall payment progress */}
          <Box sx={{ mt: 2 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                mb: 0.75,
              }}
            >
              <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
                {formatPrice(totalPaid)} از {formatPrice(totalAmount)} پرداخت
                شده
              </Typography>
              <Typography sx={{ fontSize: 11, fontWeight: 800 }}>
                {formatNumber(Math.round(paidPercent))}٪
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
                },
              }}
            />
          </Box>
        </DialogTitle>

        {/* Main content */}
        <DialogContent
          sx={{
            px: { xs: 1.5, md: 3 },
            pt: 1,
            pb: 2,
            overflowY: "auto",
          }}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "minmax(0, 1fr) 300px",
              },
              gap: 2,
              alignItems: "start",
            }}
          >
            {/* Main column */}
            <Box
              sx={{
                minWidth: 0,
                display: "flex",
                flexDirection: "column",
                gap: 2,
              }}
            >
              {/* Unassigned items: the primary action in split mode */}
              <Panel
                sx={{
                  borderColor: hasUnassignedItems
                    ? alpha(tokens.accent, 0.7)
                    : tokens.border,
                  bgcolor: hasUnassignedItems
                    ? "background.paper"
                    : alpha(tokens.free, 0.06),
                }}
              >
                <SectionTitle
                  title="محصولات تخصیص‌نیافته"
                  hint={
                    hasUnassignedItems
                      ? "روی نام فاکتور بزنید تا یک عدد از محصول به آن اضافه شود."
                      : undefined
                  }
                  action={
                    hasUnassignedItems ? (
                      <Chip
                        size="small"
                        label={`${formatNumber(unassignedItems.length)} مورد`}
                        sx={{ height: 24, fontSize: 11, fontWeight: 700 }}
                      />
                    ) : undefined
                  }
                />

                {hasUnassignedItems ? (
                  <Box sx={{ display: "flex", flexDirection: "column" }}>
                    {unassignedItems.map((item, itemIndex) => {
                      const quantity = getUnassignedQuantity(item.foodId);

                      return (
                        <Box
                          key={item.foodId}
                          sx={{
                            py: 1.25,
                            borderTop:
                              itemIndex === 0
                                ? "none"
                                : `1px dashed ${tokens.border}`,
                            display: "flex",
                            flexDirection: "column",
                            gap: 1,
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: 1,
                            }}
                          >
                            <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
                              {item.name}
                            </Typography>

                            <Typography
                              sx={{ fontSize: 11, color: "text.secondary" }}
                            >
                              {formatNumber(quantity)} عدد باقی‌مانده ·{" "}
                              {formatPrice(item.unitPrice)}
                            </Typography>
                          </Box>

                          <Box
                            sx={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: 0.75,
                            }}
                          >
                            {bills.map((bill, index) => {
                              const locked = bill.payments.length > 0;

                              return (
                                <ButtonBase
                                  key={bill.id}
                                  disabled={locked}
                                  onClick={() =>
                                    updateAllocation(bill.id, item.foodId, 1)
                                  }
                                  sx={{
                                    px: 1.25,
                                    py: 0.5,
                                    gap: 0.5,
                                    borderRadius: "999px",
                                    fontSize: 12,
                                    fontWeight: 700,
                                    border: `1px solid ${tokens.border}`,
                                    bgcolor: "background.paper",
                                    transition: "all .15s ease",
                                    "&:hover": {
                                      bgcolor: tokens.ink,
                                      color: "common.white",
                                      borderColor: tokens.ink,
                                    },
                                    "&.Mui-disabled": { opacity: 0.4 },
                                  }}
                                >
                                  <AddRoundedIcon sx={{ fontSize: 14 }} />
                                  {getBillName(bill, index)}
                                </ButtonBase>
                              );
                            })}
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>
                ) : (
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      color: "success.main",
                    }}
                  >
                    <CheckCircleRoundedIcon sx={{ fontSize: 18 }} />
                    <Typography sx={{ fontSize: 12, fontWeight: 700 }}>
                      تمام محصولات تخصیص داده شده‌اند.
                    </Typography>
                  </Box>
                )}
              </Panel>

              {/* Bills */}
              <Box>
                <SectionTitle
                  title="فاکتورهای اشخاص"
                  hint="هر فاکتور را می‌توان جداگانه پرداخت کرد."
                  action={
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<AddRoundedIcon />}
                      onClick={addBill}
                      sx={{
                        borderRadius: "999px",
                        fontSize: 12,
                        fontWeight: 700,
                        minHeight: 34,
                        px: 1.75,
                        borderColor: tokens.border,
                        color: "text.primary",
                      }}
                    >
                      افزودن فاکتور
                    </Button>
                  }
                />

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      sm: "repeat(2, minmax(0, 1fr))",
                    },
                    gap: 1.5,
                    alignItems: "start",
                  }}
                >
                  {bills.map((bill, index) => {
                    const subtotal = getBillSubtotal(bill);
                    const globalShare = getBillGlobalDiscount(bill);
                    const billDiscount = getBillDiscount(bill);
                    const billTax = getBillTax(bill);
                    const total = getBillTotal(bill);
                    const paid = getPaidAmount(bill);
                    const remaining = getRemaining(bill);
                    const locked = bill.payments.length > 0;
                    const status = getStatus(bill);
                    const meta = statusMeta[status];
                    const billPercent = total > 0 ? (paid / total) * 100 : 0;

                    return (
                      <Box
                        key={bill.id}
                        sx={{
                          bgcolor: "background.paper",
                          border: `1px solid ${
                            status === "settled" ? tokens.free : tokens.border
                          }`,
                          borderRadius: "20px",
                          minWidth: 0,
                          overflow: "hidden",
                          transition: "border-color .2s ease",
                        }}
                      >
                        {/* Bill header */}
                        <Box
                          sx={{
                            p: 1.5,
                            pb: 1.25,
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                          }}
                        >
                          <Box
                            sx={{
                              width: 30,
                              height: 30,
                              flexShrink: 0,
                              borderRadius: "10px",
                              display: "grid",
                              placeItems: "center",
                              fontSize: 13,
                              fontWeight: 900,
                              bgcolor:
                                status === "settled"
                                  ? alpha(tokens.free, 0.18)
                                  : alpha(tokens.ink, 0.08),
                              color: tokens.ink,
                            }}
                          >
                            {locked ? (
                              <LockOutlinedIcon sx={{ fontSize: 16 }} />
                            ) : (
                              formatNumber(index + 1)
                            )}
                          </Box>

                          <TextField
                            size="small"
                            fullWidth
                            value={bill.name}
                            disabled={locked}
                            placeholder={`فاکتور ${formatNumber(index + 1)}`}
                            onChange={(event) =>
                              updateBill(bill.id, (current) => ({
                                ...current,
                                name: event.target.value,
                              }))
                            }
                            sx={compactFieldSx}
                          />

                          <IconButton
                            size="small"
                            disabled={locked || bills.length <= 1}
                            onClick={() => removeBill(bill.id)}
                          >
                            <DeleteOutlineRoundedIcon fontSize="small" />
                          </IconButton>
                        </Box>

                        <Box sx={{ px: 1.5, pb: 1.5 }}>
                          <Chip
                            size="small"
                            label={meta.label}
                            sx={{
                              height: 22,
                              fontSize: 10.5,
                              fontWeight: 700,
                              bgcolor: meta.bg,
                              color: meta.color,
                              mb: 1.25,
                            }}
                          />

                          {/* Allocated products */}
                          <Box
                            sx={{
                              display: "flex",
                              flexDirection: "column",
                              gap: 1,
                            }}
                          >
                            {items.map((item) => {
                              const quantity =
                                bill.allocations[item.foodId] ?? 0;

                              if (quantity === 0) return null;

                              return (
                                <Box
                                  key={item.foodId}
                                  sx={{
                                    display: "grid",
                                    gridTemplateColumns:
                                      "minmax(0, 1fr) auto auto",
                                    gap: 1,
                                    alignItems: "center",
                                  }}
                                >
                                  <Typography
                                    sx={{
                                      fontSize: 12,
                                      fontWeight: 600,
                                      minWidth: 0,
                                    }}
                                  >
                                    {item.name}
                                  </Typography>

                                  <QuantityStepper
                                    quantity={quantity}
                                    disableMinus={locked}
                                    disablePlus={
                                      locked ||
                                      getUnassignedQuantity(item.foodId) < 1
                                    }
                                    onMinus={() =>
                                      updateAllocation(bill.id, item.foodId, -1)
                                    }
                                    onPlus={() =>
                                      updateAllocation(bill.id, item.foodId, 1)
                                    }
                                  />

                                  <Typography
                                    sx={{
                                      fontSize: 11,
                                      fontWeight: 700,
                                      minWidth: 70,
                                      textAlign: "left",
                                    }}
                                  >
                                    {formatPrice(item.unitPrice * quantity)}
                                  </Typography>
                                </Box>
                              );
                            })}

                            {subtotal === 0 && (
                              <Box
                                sx={{
                                  py: 2,
                                  borderRadius: "12px",
                                  border: `1px dashed ${tokens.border}`,
                                  textAlign: "center",
                                  color: "text.secondary",
                                  fontSize: 11.5,
                                }}
                              >
                                محصولی تخصیص داده نشده
                              </Box>
                            )}
                          </Box>

                          {/* Bill discount */}
                          <Box
                            sx={{
                              display: "grid",
                              gridTemplateColumns: "88px minmax(0, 1fr)",
                              gap: 0.75,
                              mt: 1.5,
                            }}
                          >
                            <TextField
                              select
                              size="small"
                              value={bill.discount.type}
                              disabled={locked}
                              onChange={(event) =>
                                updateBill(bill.id, (current) => ({
                                  ...current,
                                  discount: {
                                    ...current.discount,
                                    type: event.target.value as DiscountType,
                                  },
                                }))
                              }
                              sx={compactFieldSx}
                            >
                              <MenuItem value="amount">مبلغ</MenuItem>
                              <MenuItem value="percent">درصد</MenuItem>
                            </TextField>

                            <TextField
                              size="small"
                              type="number"
                              value={bill.discount.value}
                              disabled={locked}
                              placeholder="تخفیف شخصی"
                              onChange={(event) =>
                                updateBill(bill.id, (current) => ({
                                  ...current,
                                  discount: {
                                    ...current.discount,
                                    value: Math.max(
                                      0,
                                      Number(event.target.value),
                                    ),
                                  },
                                }))
                              }
                              slotProps={{
                                htmlInput: {
                                  min: 0,
                                  max:
                                    bill.discount.type === "percent"
                                      ? 100
                                      : undefined,
                                },
                              }}
                              sx={compactFieldSx}
                            />
                          </Box>

                          {/* Breakdown */}
                          <Box
                            sx={{
                              display: "flex",
                              flexDirection: "column",
                              gap: 0.5,
                              mt: 1.5,
                              pt: 1.25,
                              borderTop: `1px solid ${tokens.border}`,
                            }}
                          >
                            <Row
                              label="جمع محصولات"
                              value={formatPrice(subtotal)}
                            />

                            {globalShare > 0 && (
                              <Row
                                label="سهم تخفیف کل"
                                value={`− ${formatPrice(globalShare)}`}
                                valueColor="success.main"
                              />
                            )}

                            {billDiscount > 0 && (
                              <Row
                                label="تخفیف شخصی"
                                value={`− ${formatPrice(billDiscount)}`}
                                valueColor="success.main"
                              />
                            )}

                            {billTax > 0 && (
                              <Row
                                label="مالیات"
                                value={formatPrice(billTax)}
                              />
                            )}

                            <Box
                              sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "baseline",
                                mt: 0.75,
                              }}
                            >
                              <Typography
                                sx={{ fontSize: 12, fontWeight: 800 }}
                              >
                                مبلغ نهایی
                              </Typography>

                              <Typography
                                sx={{
                                  fontSize: 16,
                                  fontWeight: 900,
                                  color: tokens.ink,
                                }}
                              >
                                {formatPrice(total)}
                              </Typography>
                            </Box>
                          </Box>

                          {/* Payments made */}
                          {paid > 0 && (
                            <Box sx={{ mt: 1.25 }}>
                              <LinearProgress
                                variant="determinate"
                                value={clamp(billPercent, 0, 100)}
                                sx={{
                                  height: 5,
                                  borderRadius: 999,
                                  bgcolor: alpha(tokens.ink, 0.08),
                                  "& .MuiLinearProgress-bar": {
                                    borderRadius: 999,
                                    bgcolor: tokens.free,
                                  },
                                }}
                              />

                              <Box
                                sx={{
                                  mt: 1,
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: 0.5,
                                }}
                              >
                                {bill.payments.map((payment) => (
                                  <Box
                                    key={payment.id}
                                    sx={{
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "space-between",
                                      gap: 1,
                                    }}
                                  >
                                    <Box
                                      sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 0.5,
                                        color: "text.secondary",
                                      }}
                                    >
                                      {payment.method === "card" ? (
                                        <CreditCardRoundedIcon
                                          sx={{ fontSize: 14 }}
                                        />
                                      ) : (
                                        <PaymentsOutlinedIcon
                                          sx={{ fontSize: 14 }}
                                        />
                                      )}
                                      <Typography sx={{ fontSize: 11 }}>
                                        {methodLabel[payment.method]}
                                      </Typography>
                                    </Box>

                                    <Typography
                                      sx={{
                                        fontSize: 11,
                                        fontWeight: 700,
                                        color: "success.main",
                                      }}
                                    >
                                      {formatPrice(payment.amount)}
                                    </Typography>
                                  </Box>
                                ))}

                                {remaining > 0 && (
                                  <Row
                                    label="مانده"
                                    value={formatPrice(remaining)}
                                    valueColor="warning.dark"
                                  />
                                )}
                              </Box>
                            </Box>
                          )}

                          <Button
                            fullWidth
                            variant={paid > 0 ? "outlined" : "contained"}
                            disabled={remaining === 0 || subtotal === 0}
                            startIcon={<PaymentsOutlinedIcon />}
                            onClick={() => openPayment(bill)}
                            sx={{
                              mt: 1.5,
                              minHeight: 40,
                              borderRadius: "12px",
                              fontSize: 12.5,
                              fontWeight: 800,
                              boxShadow: "none",
                              ...(paid > 0
                                ? {
                                    borderColor: tokens.border,
                                    color: "text.primary",
                                  }
                                : {
                                    bgcolor: tokens.ink,
                                    "&:hover": {
                                      bgcolor: tokens.ink,
                                      boxShadow: "none",
                                    },
                                  }),
                            }}
                          >
                            {paid > 0 ? "ادامه پرداخت" : "ثبت پرداخت"}
                          </Button>
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              </Box>
            </Box>

            {/* Side column */}
            <Box
              sx={{
                position: { md: "sticky" },
                top: 0,
                display: "flex",
                flexDirection: "column",
                gap: 2,
              }}
            >
              {/* Final summary */}
              <Box
                sx={{
                  p: 2,
                  borderRadius: "20px",
                  bgcolor: tokens.ink,
                  color: "common.white",
                }}
              >
                <Typography
                  sx={{
                    fontSize: 12,
                    color: "rgba(255,255,255,0.65)",
                    mb: 0.5,
                  }}
                >
                  مانده کل
                </Typography>

                <Typography
                  sx={{
                    fontSize: 26,
                    fontWeight: 900,
                    color: tokens.accent,
                    lineHeight: 1.2,
                  }}
                >
                  {formatPrice(totalRemaining)}
                </Typography>

                <Divider
                  sx={{ my: 1.5, borderColor: "rgba(255,255,255,0.16)" }}
                />

                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}
                >
                  <Box
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography
                      sx={{ fontSize: 11.5, color: "rgba(255,255,255,0.65)" }}
                    >
                      مجموع فاکتورها
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, fontWeight: 700 }}>
                      {formatPrice(totalAmount)}
                    </Typography>
                  </Box>

                  <Box
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography
                      sx={{ fontSize: 11.5, color: "rgba(255,255,255,0.65)" }}
                    >
                      پرداخت شده
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, fontWeight: 700 }}>
                      {formatPrice(totalPaid)}
                    </Typography>
                  </Box>
                </Box>

                {canComplete && (
                  <Chip
                    size="small"
                    color="success"
                    icon={<CheckCircleRoundedIcon />}
                    label="تمام فاکتورها تسویه شده‌اند"
                    sx={{ mt: 1.5, fontWeight: 700 }}
                  />
                )}
              </Box>

              {/* Discount & tax */}
              <Panel>
                <SectionTitle
                  title="تخفیف و مالیات"
                  hint={
                    hasPayments
                      ? "پس از ثبت پرداخت قابل تغییر نیست."
                      : undefined
                  }
                />

                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                >
                  <Box>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mb: 0.75,
                      }}
                    >
                      <Typography sx={{ fontSize: 12, fontWeight: 700 }}>
                        تخفیف کل سفارش
                      </Typography>

                      {globalDiscountAmount > 0 && (
                        <Typography
                          sx={{
                            color: "success.main",
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          − {formatPrice(globalDiscountAmount)}
                        </Typography>
                      )}
                    </Box>

                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: "100px minmax(0, 1fr)",
                        gap: 0.75,
                      }}
                    >
                      <TextField
                        select
                        size="small"
                        value={globalDiscount.type}
                        disabled={hasPayments}
                        onChange={(event) =>
                          updateGlobalDiscount({
                            ...globalDiscount,
                            type: event.target.value as DiscountType,
                          })
                        }
                        sx={compactFieldSx}
                      >
                        <MenuItem value="amount">مبلغ ثابت</MenuItem>
                        <MenuItem value="percent">درصد</MenuItem>
                      </TextField>

                      <TextField
                        size="small"
                        type="number"
                        value={globalDiscount.value}
                        disabled={hasPayments}
                        placeholder="مقدار تخفیف"
                        onChange={(event) =>
                          updateGlobalDiscount({
                            ...globalDiscount,
                            value: clamp(
                              Number(event.target.value),
                              0,
                              globalDiscount.type === "percent"
                                ? 100
                                : orderSubtotal,
                            ),
                          })
                        }
                        slotProps={{
                          htmlInput: {
                            min: 0,
                            max:
                              globalDiscount.type === "percent"
                                ? 100
                                : undefined,
                          },
                        }}
                        sx={compactFieldSx}
                      />
                    </Box>
                  </Box>

                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    label="نرخ مالیات (٪)"
                    value={taxRate}
                    disabled={hasPayments}
                    onChange={(event) =>
                      setTaxRate(clamp(Number(event.target.value), 0, 100))
                    }
                    slotProps={{
                      htmlInput: {
                        min: 0,
                        max: 100,
                      },
                    }}
                    sx={compactFieldSx}
                  />
                </Box>
              </Panel>

              {/* Original order (collapsible) */}
              <Panel sx={{ p: 0, overflow: "hidden" }}>
                <ButtonBase
                  onClick={() => setOrderOpen((previous) => !previous)}
                  sx={{
                    width: "100%",
                    p: 2,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    textAlign: "right",
                  }}
                >
                  <Box>
                    <Typography sx={{ fontWeight: 800, fontSize: 14 }}>
                      سفارش اصلی
                    </Typography>
                    <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
                      {formatNumber(items.length)} محصول ·{" "}
                      {formatPrice(orderSubtotal)}
                    </Typography>
                  </Box>

                  <ExpandMoreRoundedIcon
                    sx={{
                      transition: "transform .2s ease",
                      transform: orderOpen ? "rotate(180deg)" : "none",
                    }}
                  />
                </ButtonBase>

                <Collapse in={orderOpen}>
                  <Box sx={{ px: 2, pb: 2 }}>
                    {items.map((item) => (
                      <Box
                        key={item.foodId}
                        sx={{
                          display: "grid",
                          gridTemplateColumns: "minmax(0, 1fr) auto auto",
                          gap: 1,
                          alignItems: "center",
                          py: 0.75,
                          borderTop: `1px solid ${tokens.border}`,
                        }}
                      >
                        <Typography
                          sx={{ fontSize: 12, fontWeight: 600, minWidth: 0 }}
                        >
                          {item.name}
                        </Typography>

                        <Typography
                          sx={{ fontSize: 11.5, color: "text.secondary" }}
                        >
                          × {formatNumber(item.quantity)}
                        </Typography>

                        <Typography
                          sx={{
                            fontSize: 11.5,
                            fontWeight: 700,
                            textAlign: "left",
                          }}
                        >
                          {formatPrice(item.unitPrice * item.quantity)}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Collapse>
              </Panel>
            </Box>
          </Box>
        </DialogContent>

        <Divider />

        <DialogActions
          sx={{
            px: { xs: 2, md: 3 },
            py: 1.5,
            justifyContent: "space-between",
            bgcolor: "background.paper",
          }}
        >
          <Button
            color="inherit"
            onClick={onClose}
            sx={{ borderRadius: "12px", fontWeight: 700 }}
          >
            بستن
          </Button>

          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Box
              sx={{ textAlign: "left", display: { xs: "none", sm: "block" } }}
            >
              <Typography sx={{ fontSize: 10.5, color: "text.secondary" }}>
                {hasUnassignedItems ? "محصولات تخصیص‌نیافته دارید" : "مانده کل"}
              </Typography>
              <Typography sx={{ fontSize: 14, fontWeight: 900 }}>
                {formatPrice(totalRemaining)}
              </Typography>
            </Box>

            <Button
              variant="contained"
              disabled={!canComplete}
              onClick={onClose}
              sx={{
                borderRadius: "12px",
                px: 3.5,
                minHeight: 42,
                fontWeight: 800,
                boxShadow: "none",
                bgcolor: tokens.ink,
                "&:hover": { bgcolor: tokens.ink, boxShadow: "none" },
              }}
            >
              تکمیل تسویه
            </Button>
          </Box>
        </DialogActions>
      </Dialog>

      {/* Payment dialog */}
      <Dialog
        open={paymentBillId !== null}
        onClose={closePayment}
        fullWidth
        maxWidth="xs"
        slotProps={{
          paper: {
            sx: {
              direction: "rtl",
              borderRadius: "22px",
              backgroundImage: "none",
            },
          },
        }}
      >
        <DialogTitle component="div" sx={{ pb: 1 }}>
          <Typography sx={{ fontSize: 17, fontWeight: 900 }}>
            ثبت پرداخت
          </Typography>
          {paymentBill && (
            <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
              {getBillName(paymentBill, paymentBillIndex)}
            </Typography>
          )}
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
            {/* Remaining highlight */}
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
                {formatPrice(paymentBillRemaining)}
              </Typography>
            </Box>

            <Box>
              <TextField
                autoFocus
                fullWidth
                size="small"
                type="number"
                label="مبلغ پرداخت (تومان)"
                value={paymentAmount}
                error={!!paymentError}
                helperText={paymentError || " "}
                onChange={(event) => setPaymentAmount(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !paymentInvalid) {
                    addPayment();
                  }
                }}
                slotProps={{
                  htmlInput: {
                    min: 1,
                  },
                }}
                sx={compactFieldSx}
              />

              <Box sx={{ display: "flex", gap: 0.75, mt: 0.5 }}>
                <Chip
                  size="small"
                  clickable
                  label="کل مانده"
                  onClick={() =>
                    setPaymentAmount(String(Math.round(paymentBillRemaining)))
                  }
                  sx={{ fontWeight: 700 }}
                />
                <Chip
                  size="small"
                  clickable
                  label="نصف مانده"
                  onClick={() =>
                    setPaymentAmount(
                      String(Math.round(paymentBillRemaining / 2)),
                    )
                  }
                  sx={{ fontWeight: 700 }}
                />
              </Box>
            </Box>

            <ToggleButtonGroup
              exclusive
              fullWidth
              value={paymentMethod}
              onChange={(_, value: PaymentMethod | null) => {
                if (value) setPaymentMethod(value);
              }}
              sx={{
                gap: 1,
                "& .MuiToggleButton-root": {
                  borderRadius: "12px !important",
                  border: `1px solid ${tokens.border} !important`,
                  py: 1.1,
                  gap: 0.75,
                  fontWeight: 700,
                  fontSize: 13,
                  color: "text.primary",
                  "&.Mui-selected": {
                    bgcolor: tokens.ink,
                    color: "common.white",
                    borderColor: `${tokens.ink} !important`,
                    "&:hover": { bgcolor: tokens.ink },
                  },
                },
              }}
            >
              <ToggleButton value="card">
                <CreditCardRoundedIcon sx={{ fontSize: 18 }} />
                {methodLabel.card}
              </ToggleButton>
              <ToggleButton value="cash">
                <PaymentsOutlinedIcon sx={{ fontSize: 18 }} />
                {methodLabel.cash}
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5, pt: 1 }}>
          <Button
            color="inherit"
            onClick={closePayment}
            sx={{ borderRadius: "12px", fontWeight: 700 }}
          >
            انصراف
          </Button>

          <Button
            variant="contained"
            onClick={addPayment}
            disabled={paymentInvalid}
            sx={{
              borderRadius: "12px",
              px: 3,
              fontWeight: 800,
              boxShadow: "none",
              bgcolor: tokens.ink,
              "&:hover": { bgcolor: tokens.ink, boxShadow: "none" },
            }}
          >
            ثبت پرداخت
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default SettlementDialog;
