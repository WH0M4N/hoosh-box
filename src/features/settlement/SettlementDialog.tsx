import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  alpha,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  Typography,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import type { OrderDiscount, OrderItem } from "../../types/orders";
import { tokens } from "../../ui/tokens";
import PaymentDialog from "../../components/settlement/PaymentDialog";
import SettlementHeader from "../../components/settlement/SettlementHeader";
import ItemAssignmentPanel from "../../components/settlement/ItemAssignmentPanel";
import BillCard from "../../components/settlement/BillCard";
import SettlementSummary from "../../components/settlement/SettlementSummary";
import { getBillDisplayName } from "../../utils/settlement.helpers";

type SettlementMode = "settle" | "split";
type PaymentMethod = "cash" | "card";
type BillStatus = "unpaid" | "partial" | "settled";

interface Payment {
  id: number;
  amount: number;
  method: PaymentMethod;
}

export interface Bill {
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
  taxRate?: number;
  onOrderDiscountChange?: (discount: OrderDiscount) => void;
  onClose: () => void;
}

const formatNumber = (value: number) =>
  Math.round(value).toLocaleString("fa-IR");

const formatPrice = (value: number) => `${formatNumber(value)} تومان`;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const emptyDiscount: OrderDiscount = {
  type: "amount",
  value: 0,
};

const CANVAS_BASE = "#EEF2EC";

const CANVAS_GRADIENT =
  "linear-gradient(180deg, #E1EEE7 0%, #EEF2EC 42%, #F5F2EA 100%)";

const LINE = alpha(tokens.ink, 0.1);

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

const pressSx = {
  transition: "transform .12s ease, background-color .15s ease",
  "&:active:not(.Mui-disabled)": {
    transform: "scale(0.97)",
  },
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

      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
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
        <Typography
          sx={{
            fontSize: 11,
            color: "text.secondary",
            mt: 0.25,
          }}
        >
          {hint}
        </Typography>
      )}
    </Box>

    {action}
  </Box>
);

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

  const [flash, setFlash] = useState<{
    billId: number;
    key: number;
  } | null>(null);

  const [paymentBillId, setPaymentBillId] = useState<number | null>(null);

  /* -------------------------------------------------------------- */
  /* Initialization                                                  */
  /* -------------------------------------------------------------- */

  useEffect(() => {
    if (!open) return;

    setBills([createBill(1), createBill(2)]);
    setGlobalDiscount({ ...orderDiscount });
    setFlash(null);
    setPaymentBillId(null);
  }, [open, mode, tableId]);

  // Clear the allocation highlight after it has played.
  useEffect(() => {
    if (!flash) return;

    const timer = window.setTimeout(() => setFlash(null), 900);

    return () => window.clearTimeout(timer);
  }, [flash]);

  /* -------------------------------------------------------------- */
  /* Calculations                                                    */
  /* -------------------------------------------------------------- */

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

  // A lookup object shared with ItemAssignmentPanel and BillCard.
  const unassignedQuantities = useMemo(() => {
    const result: Record<number, number> = {};

    items.forEach((item) => {
      const allocated = bills.reduce(
        (sum, bill) => sum + (bill.allocations[item.foodId] ?? 0),
        0,
      );

      result[item.foodId] = Math.max(0, item.quantity - allocated);
    });

    return result;
  }, [items, bills]);

  /* -------------------------------------------------------------- */
  /* Bill actions                                                    */
  /* -------------------------------------------------------------- */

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

    setFlash({
      billId,
      key: Date.now(),
    });
  };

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

      return {
        ...current,
        allocations,
      };
    });

    setFlash({
      billId,
      key: Date.now(),
    });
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

  /* -------------------------------------------------------------- */
  /* Payment actions                                                 */
  /* -------------------------------------------------------------- */

  const openPayment = (bill: Bill) => {
    setPaymentBillId(bill.id);
  };

  const closePayment = () => {
    setPaymentBillId(null);
  };

  const paymentBill = bills.find((entry) => entry.id === paymentBillId);

  const paymentBillIndex = bills.findIndex(
    (entry) => entry.id === paymentBillId,
  );

  const paymentBillRemaining = paymentBill ? getRemaining(paymentBill) : 0;

  const addPayment = ({
    amount,
    method,
  }: {
    amount: number;
    method: PaymentMethod;
  }) => {
    const bill = bills.find((entry) => entry.id === paymentBillId);

    const roundedAmount = Math.round(amount);

    if (
      !bill ||
      !Number.isFinite(roundedAmount) ||
      roundedAmount <= 0 ||
      roundedAmount > getRemaining(bill)
    ) {
      return;
    }

    updateBill(bill.id, (current) => ({
      ...current,
      payments: [
        ...current.payments,
        {
          id: Date.now(),
          amount: roundedAmount,
          method,
        },
      ],
    }));

    closePayment();
  };

  /* -------------------------------------------------------------- */
  /* Whole-order totals                                               */
  /* -------------------------------------------------------------- */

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

  /* -------------------------------------------------------------- */
  /* Dialog behavior                                                  */
  /* -------------------------------------------------------------- */

  // Prevent accidental backdrop/Escape dismissal after a payment.
  const handleDialogClose = (_: unknown, reason?: string) => {
    if (
      hasPayments &&
      (reason === "backdropClick" || reason === "escapeKeyDown")
    ) {
      return;
    }

    onClose();
  };

  /* -------------------------------------------------------------- */
  /* Render                                                           */
  /* -------------------------------------------------------------- */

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
              borderRadius: {
                xs: 0,
                md: "26px",
              },
              bgcolor: CANVAS_BASE,
              backgroundImage: CANVAS_GRADIENT,
              height: {
                xs: "100%",
                md: "min(860px, 94dvh)",
              },
              maxHeight: "94dvh",
              overflow: "hidden",
              fontVariantNumeric: "tabular-nums",
              display: "flex",
              flexDirection: "column",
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
        <SettlementHeader
          tableId={tableId}
          totalPaid={totalPaid}
          grandTotal={grandTotal}
          paidPercent={paidPercent}
          onClose={onClose}
        />

        {/* Main content */}
        <DialogContent
          sx={{
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            px: {
              xs: 2,
              md: 3,
            },
            py: 2,
          }}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "minmax(0, 1fr)",
                md: "minmax(0, 1fr) 300px",
              },
              gap: 2,
              alignItems: "start",
            }}
          >
            {/* Main column */}
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
                minWidth: 0,
              }}
            >
              <ItemAssignmentPanel
                items={items}
                bills={bills}
                unassignedQuantities={unassignedQuantities}
                unassignedQuantityTotal={unassignedQuantityTotal}
                allItemsAssigned={allItemsAssigned}
                onAssign={(billId, foodId) =>
                  updateAllocation(billId, foodId, 1)
                }
                onAssignAll={assignAllRemaining}
              />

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
                      xs: "minmax(0, 1fr)",
                      sm: "repeat(2, minmax(0, 1fr))",
                    },
                    gap: 1.5,
                    alignItems: "stretch",
                  }}
                >
                  {bills.map((bill, index) => {
                    const subtotal = getBillSubtotal(bill);
                    const globalShare = getBillGlobalDiscount(bill);
                    const personalDiscount = getBillDiscount(bill);
                    const tax = getBillTax(bill);
                    const total = getBillTotal(bill);
                    const paid = getPaidAmount(bill);
                    const remaining = getRemaining(bill);
                    const status = getStatus(bill);

                    return (
                      <BillCard
                        key={bill.id}
                        bill={bill}
                        index={index}
                        items={items}
                        calculations={{
                          subtotal,
                          globalDiscount: globalShare,
                          discount: personalDiscount,
                          tax,
                          total,
                          paid,
                          remaining,
                          status,
                          paidPercent: total > 0 ? (paid / total) * 100 : 0,
                        }}
                        color={getBillColor(bill)}
                        taxRate={taxRate}
                        unassignedQuantities={unassignedQuantities}
                        canRemove={bills.length > 1}
                        flashKey={flash?.billId === bill.id ? flash.key : null}
                        onNameChange={(name) => {
                          updateBill(bill.id, (current) => ({
                            ...current,
                            name,
                          }));
                        }}
                        onDiscountChange={(discount) => {
                          updateBill(bill.id, (current) => ({
                            ...current,
                            discount,
                          }));
                        }}
                        onAllocationChange={(foodId, direction) => {
                          updateAllocation(bill.id, foodId, direction);
                        }}
                        onRemove={() => removeBill(bill.id)}
                        onPayment={() => openPayment(bill)}
                      />
                    );
                  })}
                </Box>
              </Box>
            </Box>

            {/* Summary column */}
            <SettlementSummary
              items={items}
              orderSubtotal={orderSubtotal}
              grandTotal={grandTotal}
              totalPaid={totalPaid}
              totalRemaining={totalRemaining}
              paidPercent={paidPercent}
              canComplete={canComplete}
              statusLine={statusLine}
              globalDiscount={globalDiscount}
              globalDiscountAmount={globalDiscountAmount}
              hasPayments={hasPayments}
              onGlobalDiscountChange={updateGlobalDiscount}
            />
          </Box>
        </DialogContent>

        <Divider sx={{ borderColor: LINE }} />

        {/* Footer */}
        <DialogActions
          sx={{
            px: {
              xs: 2,
              md: 3,
            },
            py: 1.5,
            justifyContent: "space-between",
            bgcolor: "background.paper",
            boxShadow: `0 -10px 24px -18px ${alpha(tokens.ink, 0.35)}`,
          }}
        >
          <Button
            color="inherit"
            onClick={onClose}
            sx={{
              borderRadius: "12px",
              fontWeight: 700,
              ...pressSx,
            }}
          >
            بستن
          </Button>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
            }}
          >
            <Box
              sx={{
                textAlign: "left",
                display: {
                  xs: "none",
                  sm: "block",
                },
              }}
            >
              <Typography
                sx={{
                  fontSize: 10.5,
                  color: "text.secondary",
                }}
              >
                مانده کل
              </Typography>

              <Typography
                sx={{
                  fontSize: 14,
                  fontWeight: 900,
                }}
              >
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
                "&:hover": {
                  bgcolor: tokens.ink,
                  boxShadow: "none",
                },
              }}
            >
              تکمیل تسویه
            </Button>
          </Box>
        </DialogActions>
      </Dialog>

      {/* Payment dialog */}
      <PaymentDialog
        open={paymentBill !== undefined}
        title={
          paymentBill
            ? getBillDisplayName(paymentBill, paymentBillIndex)
            : undefined
        }
        remaining={paymentBillRemaining}
        onClose={closePayment}
        onConfirm={addPayment}
      />
    </>
  );
};

export default SettlementDialog;
