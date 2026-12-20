import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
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
  InputAdornment,
  LinearProgress,
  MenuItem,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { darken, keyframes } from "@mui/material/styles";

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
  /**
   * Tax is read-only here. Pass the venue's rate (percent) from settings;
   * defaults to 0 so nothing is added when it isn't configured.
   */
  taxRate?: number;
  onOrderDiscountChange?: (discount: OrderDiscount) => void;
  onClose: () => void;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const formatNumber = (value: number) =>
  Math.round(value).toLocaleString("fa-IR");

const formatPrice = (value: number) => `${formatNumber(value)} تومان`;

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

// Surface colours used only inside this dialog (nothing else in the app changes).
// A soft sage canvas fading to a warm off-white, with ink-tinted lines and
// shadows instead of flat grey borders.
const CANVAS_BASE = "#EEF2EC";
const CANVAS_GRADIENT =
  "linear-gradient(180deg, #E1EEE7 0%, #EEF2EC 42%, #F5F2EA 100%)";
const LINE = alpha(tokens.ink, 0.1);
const LIFT = `0 1px 2px ${alpha(tokens.ink, 0.06)}, 0 12px 26px -16px ${alpha(tokens.ink, 0.3)}`;

// Each bill keeps the same colour for its whole life (derived from its id),
// so the chips, the split bars and the cards always match.
const BILL_COLORS = [
  "#2F7D6D",
  "#C2703D",
  "#5B6FD6",
  "#B24A7A",
  "#8A7A2B",
  "#3E8FB0",
];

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

/* Motion that answers an action (never decorative loops) */
const popIn = keyframes`
  from { transform: scale(1.45); }
  to { transform: scale(1); }
`;

const cardEnter = keyframes`
  from { opacity: 0; transform: translateY(8px) scale(0.98); }
  to { opacity: 1; transform: none; }
`;

const flashRing = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;

const checkPop = keyframes`
  0% { transform: scale(0); }
  60% { transform: scale(1.25); }
  100% { transform: scale(1); }
`;

const pressSx = {
  transition: "transform .12s ease, background-color .15s ease",
  "&:active:not(.Mui-disabled)": { transform: "scale(0.97)" },
};

/** Tweens a number towards its target so totals count instead of jumping. */
const useAnimatedNumber = (target: number, duration = 350) => {
  const [value, setValue] = useState(target);
  const fromRef = useRef(target);

  useEffect(() => {
    const from = fromRef.current;
    if (from === target) return;

    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion) {
      fromRef.current = target;
      setValue(target);
      return;
    }

    let frame = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = from + (target - from) * eased;

      fromRef.current = current;
      setValue(current);

      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
};

const AnimatedPrice = ({ value }: { value: number }) => (
  <>{formatPrice(useAnimatedNumber(value))}</>
);

/* ------------------------------------------------------------------ */
/* Small presentational pieces                                         */
/* ------------------------------------------------------------------ */

const Panel = ({ children, sx }: { children: ReactNode; sx?: object }) => (
  <Box
    sx={{
      p: 2,
      bgcolor: "background.paper",
      border: `1px solid ${LINE}`,
      borderRadius: "18px",
      boxShadow: LIFT,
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
  action?: ReactNode;
}) => (
  <Box
    sx={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 1,
      mb: 1.25,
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
  dim,
}: {
  label: string;
  value: string;
  valueColor?: string;
  dim?: boolean;
}) => (
  <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
    <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
      {label}
    </Typography>
    <Typography
      sx={{
        fontSize: 11,
        fontWeight: 600,
        color: dim ? "text.disabled" : valueColor,
      }}
    >
      {value}
    </Typography>
  </Box>
);

const BillChip = ({
  label,
  color,
  disabled,
  onClick,
}: {
  label: string;
  color: string;
  disabled?: boolean;
  onClick: () => void;
}) => (
  <ButtonBase
    disabled={disabled}
    onClick={onClick}
    sx={{
      px: 1.25,
      py: 0.5,
      gap: 0.75,
      borderRadius: "999px",
      fontSize: 12,
      fontWeight: 700,
      border: `1px solid ${LINE}`,
      bgcolor: "background.paper",
      ...pressSx,
      "&:hover": { borderColor: color, bgcolor: alpha(color, 0.1) },
      "&.Mui-disabled": { opacity: 0.35 },
    }}
  >
    <Box
      sx={{
        width: 8,
        height: 8,
        borderRadius: "50%",
        bgcolor: color,
        flexShrink: 0,
      }}
    />
    <Box
      component="span"
      sx={{
        maxWidth: 96,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </Box>
  </ButtonBase>
);

const QuantityStepper = ({
  quantity,
  color,
  disableMinus,
  disablePlus,
  onMinus,
  onPlus,
}: {
  quantity: number;
  color: string;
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
      aria-label="کم کردن"
      disabled={disableMinus}
      onClick={onMinus}
      sx={{ width: 24, height: 24, ...pressSx }}
    >
      <RemoveRoundedIcon sx={{ fontSize: 15 }} />
    </IconButton>

    <Typography
      key={quantity}
      sx={{
        fontSize: 12,
        fontWeight: 800,
        minWidth: 22,
        textAlign: "center",
        animation: `${popIn} .22s ease-out`,
      }}
    >
      {formatNumber(quantity)}
    </Typography>

    <IconButton
      size="small"
      aria-label="اضافه کردن"
      disabled={disablePlus}
      onClick={onPlus}
      sx={{
        width: 24,
        height: 24,
        bgcolor: disablePlus ? "transparent" : color,
        color: "common.white",
        ...pressSx,
        "&:hover": { bgcolor: color },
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
  taxRate = 0,
  onOrderDiscountChange,
  onClose,
}: Props) => {
  const [bills, setBills] = useState<Bill[]>([]);
  const [globalDiscount, setGlobalDiscount] =
    useState<OrderDiscount>(orderDiscount);

  const [orderOpen, setOrderOpen] = useState(false);
  const [flash, setFlash] = useState<{ billId: number; key: number } | null>(
    null,
  );

  const [paymentBillId, setPaymentBillId] = useState<number | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");

  // Initialize the dialog whenever a new settlement is opened.
  // Every item starts unassigned and there are always two empty bills.
  useEffect(() => {
    if (!open) return;

    setBills([createBill(1), createBill(2)]);
    setGlobalDiscount({ ...orderDiscount });
    setOrderOpen(false);
    setFlash(null);
    setPaymentBillId(null);
    setPaymentAmount("");
    setPaymentMethod("card");
  }, [open, mode, tableId]);

  // Clear the highlight after it has played.
  useEffect(() => {
    if (!flash) return;

    const timer = window.setTimeout(() => setFlash(null), 900);

    return () => window.clearTimeout(timer);
  }, [flash]);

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

  const getBillColor = (bill: Bill) =>
    BILL_COLORS[(bill.id - 1) % BILL_COLORS.length];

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

  // Rounded to whole tomans: payments are whole numbers, so a fractional
  // total could never be paid off to exactly zero.
  const getBillTotal = (bill: Bill) =>
    Math.round(getBillTaxableAmount(bill)) + getBillTax(bill);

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

    setFlash({ billId, key: Date.now() });
  };

  // Shortcut: give every remaining item to one bill.
  const assignAllRemaining = (billId: number) => {
    const bill = bills.find((entry) => entry.id === billId);

    if (!bill || bill.payments.length > 0) return;

    updateBill(billId, (current) => {
      const allocations = { ...current.allocations };

      items.forEach((item) => {
        const remaining = getUnassignedQuantity(item.foodId);

        if (remaining > 0) {
          allocations[item.foodId] =
            (allocations[item.foodId] ?? 0) + remaining;
        }
      });

      return { ...current, allocations };
    });

    setFlash({ billId, key: Date.now() });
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

  /* ---- Whole-order totals (assigned bills + what is still unassigned) ---- */

  const billsTotal = bills.reduce((sum, bill) => sum + getBillTotal(bill), 0);

  const unassignedQuantityTotal = items.reduce(
    (sum, item) => sum + getUnassignedQuantity(item.foodId),
    0,
  );

  const unassignedSubtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * getUnassignedQuantity(item.foodId),
    0,
  );

  const unassignedTaxable = Math.max(
    0,
    unassignedSubtotal -
      (orderSubtotal
        ? globalDiscountAmount * (unassignedSubtotal / orderSubtotal)
        : 0),
  );

  // Unassigned items carry the global discount and tax, but no personal discount.
  const unassignedTotal =
    Math.round(unassignedTaxable) +
    Math.round(unassignedTaxable * (taxRate / 100));

  const grandTotal = billsTotal + unassignedTotal;

  const totalPaid = bills.reduce((sum, bill) => sum + getPaidAmount(bill), 0);

  const totalRemaining = Math.max(0, grandTotal - totalPaid);

  const paidPercent = grandTotal > 0 ? (totalPaid / grandTotal) * 100 : 0;

  const hasUnassignedItems = unassignedQuantityTotal > 0;
  const allItemsAssigned = !hasUnassignedItems;
  const allBillsPaid = bills.every((bill) => getRemaining(bill) === 0);
  const hasPayments = bills.some((bill) => bill.payments.length > 0);
  const canComplete = allItemsAssigned && allBillsPaid && billsTotal > 0;

  const statusLine = hasUnassignedItems
    ? `${formatNumber(unassignedQuantityTotal)} عدد هنوز به فاکتوری داده نشده`
    : !allBillsPaid
      ? "پرداخت فاکتورها کامل نیست"
      : billsTotal > 0
        ? "همه چیز تسویه شده است"
        : "";

  const getBillName = (bill: Bill, index: number) =>
    bill.name.trim() || `فاکتور ${formatNumber(index + 1)}`;

  // Keep the dialog open on accidental clicks once money has been recorded.
  const handleDialogClose = (_: unknown, reason?: string) => {
    if (
      hasPayments &&
      (reason === "backdropClick" || reason === "escapeKeyDown")
    ) {
      return;
    }

    onClose();
  };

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
      transition: "background-color .15s ease",
      "& fieldset": { borderColor: "transparent" },
      "&:hover fieldset": { borderColor: LINE },
      "&.Mui-focused": { bgcolor: "background.paper" },
      "&.Mui-focused fieldset": { borderColor: tokens.ink, borderWidth: 1 },
    },
    "& .MuiInputBase-input": {
      py: 1,
    },
  };

  const BILL_ITEMS_HEIGHT = 148;

  return (
    <>
      <Dialog
        open={open}
        onClose={handleDialogClose}
        fullWidth
        maxWidth="lg"
        slotProps={{
          paper: {
            sx: {
              direction: "rtl",
              borderRadius: { xs: 0, md: "26px" },
              bgcolor: CANVAS_BASE,
              backgroundImage: CANVAS_GRADIENT,
              height: { xs: "100%", md: "min(860px, 94dvh)" },
              maxHeight: "94dvh",
              overflow: "hidden",
              fontVariantNumeric: "tabular-nums",
              "@media (prefers-reduced-motion: reduce)": {
                "& *": {
                  animation: "none !important",
                  transition: "none !important",
                },
              },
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
                  محصولات را بین فاکتورها تقسیم و جداگانه پرداخت کنید
                </Typography>
              </Box>
            </Box>

            <IconButton
              onClick={onClose}
              size="small"
              aria-label="بستن"
              sx={{ bgcolor: alpha(tokens.ink, 0.06), ...pressSx }}
            >
              <CloseRoundedIcon />
            </IconButton>
          </Box>

          {/* Whole-order payment progress */}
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
        </DialogTitle>

        {/* Main content */}
        <DialogContent
          sx={{
            px: { xs: 1.5, md: 3 },
            pt: 1,
            pb: 2,
            overflowY: "auto",
            scrollbarGutter: "stable",
          }}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "minmax(0, 1fr) 290px",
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
              {/* Assignment tray.
                  Rows never disappear: fully assigned items just dim, so
                  nothing below this panel changes position. */}
              <Panel
                sx={{
                  borderColor: hasUnassignedItems
                    ? alpha(tokens.accent, 0.8)
                    : alpha(tokens.free, 0.6),
                  backgroundImage: `linear-gradient(${alpha(
                    hasUnassignedItems ? tokens.accent : tokens.free,
                    hasUnassignedItems ? 0.1 : 0.08,
                  )}, ${alpha(
                    hasUnassignedItems ? tokens.accent : tokens.free,
                    hasUnassignedItems ? 0.1 : 0.08,
                  )})`,
                  transition: "border-color .3s ease",
                }}
              >
                <SectionTitle
                  title="محصولات سفارش"
                  hint="برای هر محصول، فاکتور مورد نظر را انتخاب کنید."
                  action={
                    <Chip
                      size="small"
                      icon={
                        allItemsAssigned ? (
                          <CheckCircleRoundedIcon />
                        ) : undefined
                      }
                      color={allItemsAssigned ? "success" : "default"}
                      label={
                        allItemsAssigned
                          ? "همه تخصیص یافت"
                          : `${formatNumber(unassignedQuantityTotal)} عدد مانده`
                      }
                      sx={{
                        height: 26,
                        minWidth: 112,
                        fontSize: 11,
                        fontWeight: 700,
                        transition: "background-color .3s ease",
                      }}
                    />
                  }
                />

                {/* Assign everything at once */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 0.75,
                    pb: 1.25,
                    borderBottom: `1px solid ${LINE}`,
                  }}
                >
                  <Typography
                    sx={{ fontSize: 11.5, color: "text.secondary", ml: 0.5 }}
                  >
                    همه باقی‌مانده‌ها به:
                  </Typography>

                  {bills.map((bill, index) => (
                    <BillChip
                      key={bill.id}
                      label={getBillName(bill, index)}
                      color={getBillColor(bill)}
                      disabled={bill.payments.length > 0 || !hasUnassignedItems}
                      onClick={() => assignAllRemaining(bill.id)}
                    />
                  ))}
                </Box>

                <Box sx={{ maxHeight: 280, overflowY: "auto" }}>
                  {items.map((item, itemIndex) => {
                    const remaining = getUnassignedQuantity(item.foodId);
                    const done = remaining === 0;

                    return (
                      <Box
                        key={item.foodId}
                        sx={{
                          display: "grid",
                          gridTemplateColumns: {
                            xs: "1fr",
                            sm: "minmax(0, 210px) minmax(0, 1fr)",
                          },
                          gap: { xs: 0.75, sm: 1.5 },
                          alignItems: "center",
                          py: 1,
                          borderTop:
                            itemIndex === 0 ? "none" : `1px dashed ${LINE}`,
                        }}
                      >
                        {/* Name + how the item is split across bills */}
                        <Box sx={{ minWidth: 0 }}>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              gap: 1,
                              mb: 0.5,
                            }}
                          >
                            <Typography
                              noWrap
                              sx={{
                                fontSize: 12.5,
                                fontWeight: 700,
                                opacity: done ? 0.55 : 1,
                              }}
                            >
                              {item.name}
                            </Typography>

                            <Typography
                              sx={{
                                fontSize: 11,
                                fontWeight: 700,
                                flexShrink: 0,
                                color: done ? "success.main" : "text.secondary",
                              }}
                            >
                              {formatNumber(item.quantity - remaining)} از{" "}
                              {formatNumber(item.quantity)}
                            </Typography>
                          </Box>

                          <Box
                            sx={{
                              display: "flex",
                              gap: "2px",
                              height: 6,
                              borderRadius: 999,
                              overflow: "hidden",
                              bgcolor: alpha(tokens.ink, 0.08),
                            }}
                          >
                            {bills.map((bill) => {
                              const quantity =
                                bill.allocations[item.foodId] ?? 0;

                              if (quantity === 0) return null;

                              return (
                                <Box
                                  key={bill.id}
                                  sx={{
                                    flexGrow: quantity,
                                    flexBasis: 0,
                                    bgcolor: getBillColor(bill),
                                    transition: "flex-grow .3s ease",
                                  }}
                                />
                              );
                            })}

                            {remaining > 0 && (
                              <Box
                                sx={{
                                  flexGrow: remaining,
                                  flexBasis: 0,
                                  transition: "flex-grow .3s ease",
                                }}
                              />
                            )}
                          </Box>
                        </Box>

                        {/* One tap per bill */}
                        <Box
                          sx={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 0.75,
                          }}
                        >
                          {bills.map((bill, index) => (
                            <BillChip
                              key={bill.id}
                              label={getBillName(bill, index)}
                              color={getBillColor(bill)}
                              disabled={bill.payments.length > 0 || done}
                              onClick={() =>
                                updateAllocation(bill.id, item.foodId, 1)
                              }
                            />
                          ))}
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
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
                        borderColor: LINE,
                        color: "text.primary",
                        ...pressSx,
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
                    alignItems: "stretch",
                  }}
                >
                  {bills.map((bill, index) => {
                    const color = getBillColor(bill);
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
                    const paymentSummary = bill.payments
                      .map(
                        (payment) =>
                          `${methodLabel[payment.method]} ${formatNumber(payment.amount)}`,
                      )
                      .join(" · ");

                    return (
                      <Box
                        key={bill.id}
                        sx={{
                          position: "relative",
                          display: "flex",
                          flexDirection: "column",
                          gap: 1.25,
                          p: 1.5,
                          bgcolor:
                            status === "settled"
                              ? alpha(tokens.free, 0.06)
                              : "background.paper",
                          border: `1px solid ${
                            status === "settled" ? tokens.free : LINE
                          }`,
                          borderRadius: "20px",
                          boxShadow: LIFT,
                          backgroundImage:
                            status === "settled"
                              ? "none"
                              : `linear-gradient(180deg, ${alpha(color, 0.09)} 0%, transparent 110px)`,
                          minWidth: 0,
                          overflow: "hidden",
                          transition:
                            "border-color .3s ease, background-color .3s ease",
                          animation: `${cardEnter} .25s ease-out`,
                        }}
                      >
                        {/* Pulse when something lands in this bill */}
                        {flash?.billId === bill.id && (
                          <Box
                            key={flash.key}
                            aria-hidden
                            sx={{
                              position: "absolute",
                              inset: 0,
                              borderRadius: "inherit",
                              pointerEvents: "none",
                              color,
                              bgcolor: alpha(color, 0.07),
                              boxShadow: "inset 0 0 0 2px currentColor",
                              animation: `${flashRing} .8s ease-out forwards`,
                            }}
                          />
                        )}

                        {/* Header */}
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 1 }}
                        >
                          <Box
                            sx={{
                              width: 32,
                              height: 32,
                              flexShrink: 0,
                              borderRadius: "11px",
                              display: "grid",
                              placeItems: "center",
                              fontSize: 13,
                              fontWeight: 900,
                              bgcolor: alpha(color, 0.16),
                              color,
                            }}
                          >
                            {status === "settled" ? (
                              <CheckCircleRoundedIcon
                                sx={{
                                  fontSize: 18,
                                  animation: `${checkPop} .35s ease-out`,
                                }}
                              />
                            ) : locked ? (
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
                            aria-label="حذف فاکتور"
                            disabled={locked || bills.length <= 1}
                            onClick={() => removeBill(bill.id)}
                            sx={pressSx}
                          >
                            <DeleteOutlineRoundedIcon fontSize="small" />
                          </IconButton>
                        </Box>

                        {/* Fixed-height product list: the card never resizes */}
                        <Box
                          sx={{
                            height: BILL_ITEMS_HEIGHT,
                            overflowY: "auto",
                            scrollbarGutter: "stable",
                            display: "flex",
                            flexDirection: "column",
                            gap: 1,
                          }}
                        >
                          {items.map((item) => {
                            const quantity = bill.allocations[item.foodId] ?? 0;

                            if (quantity === 0) return null;

                            return (
                              <Box
                                key={item.foodId}
                                sx={{
                                  display: "grid",
                                  gridTemplateColumns:
                                    "minmax(0, 1fr) auto 78px",
                                  gap: 1,
                                  alignItems: "center",
                                  minHeight: 30,
                                }}
                              >
                                <Typography
                                  noWrap
                                  sx={{ fontSize: 12, fontWeight: 600 }}
                                >
                                  {item.name}
                                </Typography>

                                <QuantityStepper
                                  quantity={quantity}
                                  color={color}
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
                                    textAlign: "left",
                                  }}
                                >
                                  {formatNumber(item.unitPrice * quantity)}
                                </Typography>
                              </Box>
                            );
                          })}

                          {subtotal === 0 && (
                            <Box
                              sx={{
                                flex: 1,
                                display: "grid",
                                placeItems: "center",
                                textAlign: "center",
                                borderRadius: "14px",
                                border: `1px dashed ${alpha(color, 0.5)}`,
                                color: "text.secondary",
                                fontSize: 11.5,
                                px: 2,
                              }}
                            >
                              محصولی در این فاکتور نیست.
                              <br />
                              از بخش بالا محصول اضافه کنید.
                            </Box>
                          )}
                        </Box>

                        {/* Personal discount, clearly labelled */}
                        <Box>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              mb: 0.5,
                            }}
                          >
                            <Typography
                              sx={{ fontSize: 11.5, fontWeight: 700 }}
                            >
                              تخفیف این فاکتور
                            </Typography>
                            <Typography
                              sx={{
                                fontSize: 11,
                                fontWeight: 700,
                                color:
                                  billDiscount > 0
                                    ? "success.main"
                                    : "text.disabled",
                              }}
                            >
                              {billDiscount > 0
                                ? `− ${formatPrice(billDiscount)}`
                                : "—"}
                            </Typography>
                          </Box>

                          <Box
                            sx={{
                              display: "grid",
                              gridTemplateColumns: "92px minmax(0, 1fr)",
                              gap: 0.75,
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
                              <MenuItem value="amount">مبلغ ثابت</MenuItem>
                              <MenuItem value="percent">درصد</MenuItem>
                            </TextField>

                            <TextField
                              size="small"
                              type="number"
                              value={
                                bill.discount.value === 0
                                  ? ""
                                  : bill.discount.value
                              }
                              disabled={locked}
                              placeholder={
                                bill.discount.type === "percent"
                                  ? "درصد تخفیف"
                                  : "مبلغ تخفیف"
                              }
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
                                input: {
                                  endAdornment: (
                                    <InputAdornment position="end">
                                      <Typography
                                        sx={{
                                          fontSize: 11,
                                          color: "text.secondary",
                                        }}
                                      >
                                        {bill.discount.type === "percent"
                                          ? "٪"
                                          : "تومان"}
                                      </Typography>
                                    </InputAdornment>
                                  ),
                                },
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
                        </Box>

                        {/* Breakdown: every row is always present */}
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 0.5,
                            pt: 1.25,
                            borderTop: `1px solid ${LINE}`,
                          }}
                        >
                          <Row
                            label="جمع محصولات"
                            value={formatPrice(subtotal)}
                            dim={subtotal === 0}
                          />
                          <Row
                            label="سهم تخفیف کل سفارش"
                            value={
                              globalShare > 0
                                ? `− ${formatPrice(globalShare)}`
                                : "—"
                            }
                            valueColor="success.main"
                            dim={globalShare <= 0}
                          />
                          {taxRate > 0 && (
                            <Row
                              label={`مالیات (${formatNumber(taxRate)}٪)`}
                              value={formatPrice(billTax)}
                              dim={billTax === 0}
                            />
                          )}

                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "baseline",
                              mt: 0.5,
                            }}
                          >
                            <Typography sx={{ fontSize: 12, fontWeight: 800 }}>
                              مبلغ نهایی
                            </Typography>

                            <Typography
                              sx={{
                                fontSize: 16,
                                fontWeight: 900,
                                color: tokens.ink,
                              }}
                            >
                              <AnimatedPrice value={total} />
                            </Typography>
                          </Box>
                        </Box>

                        {/* Payment state: fixed size, one line of history */}
                        <Box>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              mb: 0.75,
                            }}
                          >
                            <Chip
                              size="small"
                              label={meta.label}
                              sx={{
                                height: 22,
                                fontSize: 10.5,
                                fontWeight: 700,
                                bgcolor: meta.bg,
                                color: meta.color,
                                transition: "background-color .3s ease",
                              }}
                            />

                            <Typography sx={{ fontSize: 11, fontWeight: 700 }}>
                              {formatNumber(paid)} از {formatNumber(total)}
                            </Typography>
                          </Box>

                          <LinearProgress
                            variant="determinate"
                            value={clamp(billPercent, 0, 100)}
                            sx={{
                              height: 5,
                              borderRadius: 999,
                              bgcolor: alpha(tokens.ink, 0.08),
                              "& .MuiLinearProgress-bar": {
                                borderRadius: 999,
                                bgcolor:
                                  status === "settled"
                                    ? tokens.free
                                    : "warning.main",
                                transition:
                                  "transform .5s cubic-bezier(.2,.8,.2,1)",
                              },
                            }}
                          />

                          <Typography
                            noWrap
                            title={paymentSummary}
                            sx={{
                              mt: 0.5,
                              minHeight: 16,
                              fontSize: 10.5,
                              color: "text.secondary",
                            }}
                          >
                            {paymentSummary || "\u00A0"}
                          </Typography>
                        </Box>

                        <Button
                          fullWidth
                          variant={paid > 0 ? "outlined" : "contained"}
                          disabled={remaining === 0 || subtotal === 0}
                          startIcon={<PaymentsOutlinedIcon />}
                          onClick={() => openPayment(bill)}
                          sx={{
                            mt: "auto",
                            minHeight: 40,
                            borderRadius: "12px",
                            fontSize: 12.5,
                            fontWeight: 800,
                            boxShadow: "none",
                            ...pressSx,
                            ...(paid > 0
                              ? {
                                  borderColor: LINE,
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
                gap: 1.5,
              }}
            >
              {/* Summary */}
              <Box
                sx={{
                  p: 2,
                  borderRadius: "20px",
                  bgcolor: tokens.ink,
                  backgroundImage: `linear-gradient(155deg, ${tokens.ink} 0%, ${darken(tokens.ink, 0.3)} 100%)`,
                  boxShadow: `0 16px 32px -18px ${alpha(tokens.ink, 0.75)}`,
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
                  <AnimatedPrice value={totalRemaining} />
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
                      کل سفارش
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, fontWeight: 700 }}>
                      {formatPrice(grandTotal)}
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

                {/* Always one line, so the card height never changes */}
                <Box
                  sx={{
                    mt: 1.5,
                    minHeight: 20,
                    display: "flex",
                    alignItems: "center",
                    gap: 0.75,
                    color: canComplete
                      ? tokens.accent
                      : "rgba(255,255,255,0.65)",
                    transition: "color .3s ease",
                  }}
                >
                  {canComplete && (
                    <CheckCircleRoundedIcon
                      sx={{
                        fontSize: 16,
                        animation: `${checkPop} .35s ease-out`,
                      }}
                    />
                  )}
                  <Typography sx={{ fontSize: 11.5, fontWeight: 700 }}>
                    {statusLine || "\u00A0"}
                  </Typography>
                </Box>
              </Box>

              {/* Order-wide discount (tax is read-only and not shown as a field) */}
              <Panel sx={{ p: 1.5 }}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                  }}
                >
                  <Typography sx={{ fontSize: 13, fontWeight: 800 }}>
                    تخفیف کل سفارش
                  </Typography>

                  <Typography
                    sx={{
                      fontSize: 11.5,
                      fontWeight: 700,
                      color:
                        globalDiscountAmount > 0
                          ? "success.main"
                          : "text.disabled",
                    }}
                  >
                    {globalDiscountAmount > 0
                      ? `− ${formatPrice(globalDiscountAmount)}`
                      : "—"}
                  </Typography>
                </Box>

                <Typography
                  sx={{
                    fontSize: 10.5,
                    color: "text.secondary",
                    mb: 1,
                    mt: 0.25,
                  }}
                >
                  بین همه فاکتورها تقسیم می‌شود؛ پس از اولین پرداخت قفل است.
                </Typography>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "92px minmax(0, 1fr)",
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
                    value={
                      globalDiscount.value === 0 ? "" : globalDiscount.value
                    }
                    disabled={hasPayments}
                    placeholder={
                      globalDiscount.type === "percent"
                        ? "درصد تخفیف"
                        : "مبلغ تخفیف"
                    }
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
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <Typography
                              sx={{ fontSize: 11, color: "text.secondary" }}
                            >
                              {globalDiscount.type === "percent"
                                ? "٪"
                                : "تومان"}
                            </Typography>
                          </InputAdornment>
                        ),
                      },
                      htmlInput: {
                        min: 0,
                        max:
                          globalDiscount.type === "percent" ? 100 : undefined,
                      },
                    }}
                    sx={compactFieldSx}
                  />
                </Box>
              </Panel>

              {/* Original order: compact reference, collapsed by default */}
              <Panel sx={{ p: 0, overflow: "hidden" }}>
                <ButtonBase
                  onClick={() => setOrderOpen((previous) => !previous)}
                  aria-expanded={orderOpen}
                  sx={{
                    width: "100%",
                    px: 1.5,
                    py: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    textAlign: "right",
                  }}
                >
                  <Typography sx={{ fontWeight: 800, fontSize: 12.5 }}>
                    سفارش اصلی
                    <Box
                      component="span"
                      sx={{
                        fontWeight: 500,
                        color: "text.secondary",
                        fontSize: 11,
                        mr: 1,
                      }}
                    >
                      {formatNumber(items.length)} محصول
                    </Box>
                  </Typography>

                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <Typography sx={{ fontSize: 11.5, fontWeight: 700 }}>
                      {formatPrice(orderSubtotal)}
                    </Typography>
                    <ExpandMoreRoundedIcon
                      sx={{
                        fontSize: 20,
                        transition: "transform .2s ease",
                        transform: orderOpen ? "rotate(180deg)" : "none",
                      }}
                    />
                  </Box>
                </ButtonBase>

                <Collapse in={orderOpen}>
                  <Box
                    sx={{ px: 1.5, pb: 1, maxHeight: 150, overflowY: "auto" }}
                  >
                    {items.map((item) => (
                      <Box
                        key={item.foodId}
                        sx={{
                          display: "grid",
                          gridTemplateColumns: "minmax(0, 1fr) auto auto",
                          gap: 1,
                          alignItems: "center",
                          py: 0.5,
                          borderTop: `1px solid ${LINE}`,
                        }}
                      >
                        <Typography
                          noWrap
                          sx={{ fontSize: 11, fontWeight: 600 }}
                        >
                          {item.name}
                        </Typography>

                        <Typography
                          sx={{ fontSize: 10.5, color: "text.secondary" }}
                        >
                          × {formatNumber(item.quantity)}
                        </Typography>

                        <Typography
                          sx={{
                            fontSize: 10.5,
                            fontWeight: 700,
                            textAlign: "left",
                          }}
                        >
                          {formatNumber(item.unitPrice * item.quantity)}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Collapse>
              </Panel>
            </Box>
          </Box>
        </DialogContent>

        <Divider sx={{ borderColor: LINE }} />

        <DialogActions
          sx={{
            px: { xs: 2, md: 3 },
            py: 1.5,
            justifyContent: "space-between",
            bgcolor: "background.paper",
            boxShadow: `0 -10px 24px -18px ${alpha(tokens.ink, 0.35)}`,
          }}
        >
          <Button
            color="inherit"
            onClick={onClose}
            sx={{ borderRadius: "12px", fontWeight: 700, ...pressSx }}
          >
            بستن
          </Button>

          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Box
              sx={{ textAlign: "left", display: { xs: "none", sm: "block" } }}
            >
              <Typography sx={{ fontSize: 10.5, color: "text.secondary" }}>
                مانده کل
              </Typography>
              <Typography sx={{ fontSize: 14, fontWeight: 900 }}>
                <AnimatedPrice value={totalRemaining} />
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
                ...pressSx,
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
              fontVariantNumeric: "tabular-nums",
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
                  border: `1px solid ${LINE} !important`,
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
              ...pressSx,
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
