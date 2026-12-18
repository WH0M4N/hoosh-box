import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";

import type { OrderDiscount, OrderItem } from "../../types/orders";
import { tokens } from "../../ui/tokens";

type SettlementMode = "settle" | "split";
type DiscountType = "amount" | "percent";
type PaymentMethod = "cash" | "card";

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

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const emptyDiscount: OrderDiscount = {
  type: "amount",
  value: 0,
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

  const getBillName = (bill: Bill, index: number) =>
    bill.name.trim() || `فاکتور ${index + 1}`;

  const compactFieldSx = {
    "& .MuiOutlinedInput-root": {
      borderRadius: "10px",
      fontSize: 13,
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
              borderRadius: { xs: 0, md: "22px" },
              bgcolor: tokens.canvas,
              backgroundImage: "none",
              height: { xs: "100%", md: "min(850px, 94dvh)" },
              maxHeight: "94dvh",
              overflow: "hidden",
            },
          },
        }}
      >
        {/* Header */}
        <DialogTitle
          sx={{
            px: 2.5,
            py: 1.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
            }}
          >
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: "12px",
                display: "grid",
                placeItems: "center",
                bgcolor: "rgba(23,79,74,0.10)",
                color: tokens.ink,
              }}
            >
              <ReceiptLongOutlinedIcon />
            </Box>

            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: 16 }}>
                تسویه حساب
              </Typography>
              <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
                میز {tableId ?? "—"} · مدیریت فاکتورها
              </Typography>
            </Box>
          </Box>

          <IconButton onClick={onClose} size="small">
            <CloseRoundedIcon />
          </IconButton>
        </DialogTitle>

        <Divider />

        {/* Main content */}
        <DialogContent
          sx={{
            p: { xs: 1.5, md: 2 },
            overflowY: "auto",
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
                gap: 1.5,
              }}
            >
              {/* Original order */}
              <Box
                sx={{
                  p: 1.5,
                  bgcolor: "background.paper",
                  border: `1px solid ${tokens.border}`,
                  borderRadius: "15px",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    mb: 1,
                  }}
                >
                  <Typography sx={{ fontWeight: 800, fontSize: 13 }}>
                    سفارش اصلی
                  </Typography>

                  <Chip
                    size="small"
                    label={`${items.length} محصول`}
                    sx={{ height: 23, fontSize: 10 }}
                  />
                </Box>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1fr) auto auto",
                    gap: 1,
                    mb: 0.75,
                  }}
                >
                  {["محصول", "تعداد", "مبلغ"].map((label) => (
                    <Typography
                      key={label}
                      sx={{
                        fontSize: 10,
                        color: "text.secondary",
                        fontWeight: 700,
                      }}
                    >
                      {label}
                    </Typography>
                  ))}
                </Box>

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
                      sx={{
                        fontSize: 12,
                        fontWeight: 600,
                        minWidth: 0,
                      }}
                    >
                      {item.name}
                    </Typography>

                    <Typography
                      sx={{
                        fontSize: 12,
                        color: "text.secondary",
                      }}
                    >
                      × {item.quantity.toLocaleString("fa-IR")}
                    </Typography>

                    <Typography
                      sx={{
                        fontSize: 12,
                        fontWeight: 700,
                        textAlign: "left",
                      }}
                    >
                      {formatPrice(item.unitPrice * item.quantity)}
                    </Typography>
                  </Box>
                ))}

                <Divider sx={{ my: 1 }} />

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <Typography sx={{ fontWeight: 800, fontSize: 12 }}>
                    جمع سفارش
                  </Typography>

                  <Typography sx={{ fontWeight: 800, fontSize: 13 }}>
                    {formatPrice(orderSubtotal)}
                  </Typography>
                </Box>
              </Box>

              {/* Global discount */}
              <Box
                sx={{
                  p: 1.5,
                  bgcolor: "background.paper",
                  border: `1px solid ${tokens.border}`,
                  borderRadius: "15px",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    mb: 1,
                  }}
                >
                  <Typography sx={{ fontWeight: 800, fontSize: 13 }}>
                    تخفیف کل سفارش
                  </Typography>

                  <Typography
                    sx={{
                      color: "success.main",
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {formatPrice(globalDiscountAmount)}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "110px minmax(0, 1fr)",
                    gap: 1,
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
                          globalDiscount.type === "percent" ? 100 : undefined,
                      },
                    }}
                    sx={compactFieldSx}
                  />
                </Box>
              </Box>

              {/* Bills */}
              <Box>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    mb: 1,
                  }}
                >
                  <Box>
                    <Typography sx={{ fontWeight: 800, fontSize: 13 }}>
                      فاکتورهای اشخاص
                    </Typography>

                    <Typography sx={{ fontSize: 10, color: "text.secondary" }}>
                      محصولات را بین افراد تقسیم کنید.
                    </Typography>
                  </Box>

                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<AddRoundedIcon />}
                    onClick={addBill}
                    sx={{
                      borderRadius: "9px",
                      fontSize: 11,
                      fontWeight: 700,
                      minHeight: 32,
                    }}
                  >
                    افزودن فاکتور
                  </Button>
                </Box>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      sm: "repeat(2, minmax(0, 1fr))",
                    },
                    gap: 1.25,
                    alignItems: "start",
                  }}
                >
                  {bills.map((bill, index) => {
                    const subtotal = getBillSubtotal(bill);
                    const globalShare = getBillGlobalDiscount(bill);
                    const billDiscount = getBillDiscount(bill);
                    const total = getBillTotal(bill);
                    const paid = getPaidAmount(bill);
                    const remaining = getRemaining(bill);
                    const locked = bill.payments.length > 0;

                    return (
                      <Box
                        key={bill.id}
                        sx={{
                          p: 1.5,
                          bgcolor: "background.paper",
                          border: `1px solid ${
                            remaining === 0 && paid > 0
                              ? tokens.free
                              : tokens.border
                          }`,
                          borderRadius: "15px",
                          minWidth: 0,
                        }}
                      >
                        {/* Bill header */}
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 0.75,
                            mb: 1.25,
                          }}
                        >
                          <TextField
                            size="small"
                            fullWidth
                            value={bill.name}
                            disabled={locked}
                            placeholder={`فاکتور ${index + 1}`}
                            onChange={(event) =>
                              updateBill(bill.id, (current) => ({
                                ...current,
                                name: event.target.value,
                              }))
                            }
                            sx={compactFieldSx}
                          />

                          <Chip
                            size="small"
                            label={
                              remaining === 0 && paid > 0
                                ? "تسویه"
                                : paid > 0
                                  ? "ناقص"
                                  : "پرداخت نشده"
                            }
                            color={
                              remaining === 0 && paid > 0
                                ? "success"
                                : paid > 0
                                  ? "warning"
                                  : "default"
                            }
                            sx={{ height: 25, fontSize: 9 }}
                          />

                          <IconButton
                            size="small"
                            disabled={locked || bills.length <= 1}
                            onClick={() => removeBill(bill.id)}
                          >
                            <DeleteOutlineRoundedIcon fontSize="small" />
                          </IconButton>
                        </Box>

                        {/* Allocated products */}
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 0.75,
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
                                    "minmax(0, 1fr) auto auto",
                                  gap: 0.75,
                                  alignItems: "center",
                                }}
                              >
                                <Typography
                                  sx={{
                                    fontSize: 11,
                                    fontWeight: 600,
                                  }}
                                >
                                  {item.name}
                                </Typography>

                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 0.5,
                                  }}
                                >
                                  <IconButton
                                    size="small"
                                    disabled={locked}
                                    onClick={() =>
                                      updateAllocation(bill.id, item.foodId, -1)
                                    }
                                    sx={{
                                      width: 23,
                                      height: 23,
                                      border: `1px solid ${tokens.border}`,
                                      borderRadius: "7px",
                                    }}
                                  >
                                    <RemoveRoundedIcon sx={{ fontSize: 14 }} />
                                  </IconButton>

                                  <Typography
                                    sx={{
                                      fontSize: 11,
                                      fontWeight: 800,
                                      minWidth: 15,
                                      textAlign: "center",
                                    }}
                                  >
                                    {quantity.toLocaleString("fa-IR")}
                                  </Typography>

                                  <IconButton
                                    size="small"
                                    disabled={
                                      locked ||
                                      getUnassignedQuantity(item.foodId) < 1
                                    }
                                    onClick={() =>
                                      updateAllocation(bill.id, item.foodId, 1)
                                    }
                                    sx={{
                                      width: 23,
                                      height: 23,
                                      border: `1px solid ${tokens.border}`,
                                      borderRadius: "7px",
                                    }}
                                  >
                                    <AddRoundedIcon sx={{ fontSize: 14 }} />
                                  </IconButton>
                                </Box>

                                <Typography
                                  sx={{
                                    fontSize: 10,
                                    fontWeight: 700,
                                    textAlign: "left",
                                  }}
                                >
                                  {formatPrice(item.unitPrice * quantity)}
                                </Typography>
                              </Box>
                            );
                          })}

                          {subtotal === 0 && (
                            <Typography
                              sx={{
                                py: 1.5,
                                textAlign: "center",
                                color: "text.secondary",
                                fontSize: 11,
                              }}
                            >
                              محصولی تخصیص داده نشده
                            </Typography>
                          )}
                        </Box>

                        <Divider sx={{ my: 1 }} />

                        {/* Bill discount */}
                        <Box
                          sx={{
                            display: "grid",
                            gridTemplateColumns: "90px minmax(0, 1fr)",
                            gap: 0.75,
                            mb: 1,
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

                        {/* Totals */}
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 0.5,
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                            }}
                          >
                            <Typography
                              sx={{ fontSize: 10, color: "text.secondary" }}
                            >
                              سهم تخفیف کل
                            </Typography>
                            <Typography sx={{ fontSize: 10 }}>
                              {formatPrice(globalShare)}
                            </Typography>
                          </Box>

                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                            }}
                          >
                            <Typography
                              sx={{ fontSize: 10, color: "text.secondary" }}
                            >
                              تخفیف شخصی
                            </Typography>
                            <Typography
                              sx={{ fontSize: 10, color: "success.main" }}
                            >
                              {formatPrice(billDiscount)}
                            </Typography>
                          </Box>

                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                            }}
                          >
                            <Typography
                              sx={{ fontSize: 10, color: "text.secondary" }}
                            >
                              مالیات
                            </Typography>
                            <Typography sx={{ fontSize: 10 }}>
                              {formatPrice(getBillTax(bill))}
                            </Typography>
                          </Box>

                          <Divider sx={{ my: 0.5 }} />

                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                            }}
                          >
                            <Typography sx={{ fontSize: 12, fontWeight: 800 }}>
                              مبلغ نهایی
                            </Typography>

                            <Typography
                              sx={{
                                fontSize: 13,
                                fontWeight: 900,
                                color: tokens.ink,
                              }}
                            >
                              {formatPrice(total)}
                            </Typography>
                          </Box>

                          {paid > 0 && (
                            <Box
                              sx={{
                                display: "flex",
                                justifyContent: "space-between",
                              }}
                            >
                              <Typography
                                sx={{ fontSize: 10, color: "text.secondary" }}
                              >
                                پرداخت شده
                              </Typography>
                              <Typography
                                sx={{ fontSize: 10, color: "success.main" }}
                              >
                                {formatPrice(paid)}
                              </Typography>
                            </Box>
                          )}

                          <Button
                            fullWidth
                            size="small"
                            variant="contained"
                            disabled={remaining === 0 || subtotal === 0}
                            startIcon={<PaymentsOutlinedIcon />}
                            onClick={() => {
                              setPaymentBillId(bill.id);
                              setPaymentAmount(String(remaining));
                            }}
                            sx={{
                              mt: 0.75,
                              minHeight: 34,
                              borderRadius: "9px",
                              fontSize: 11,
                              fontWeight: 800,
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

            {/* Summary column */}
            <Box
              sx={{
                position: { md: "sticky" },
                top: 0,
                display: "flex",
                flexDirection: "column",
                gap: 1.5,
              }}
            >
              {/* Unassigned items */}
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: "15px",
                  bgcolor: "background.paper",
                  border: `1px solid ${tokens.border}`,
                }}
              >
                <Typography sx={{ fontSize: 13, fontWeight: 800, mb: 1 }}>
                  محصولات تخصیص‌نیافته
                </Typography>

                {items.map((item) => {
                  const quantity = getUnassignedQuantity(item.foodId);

                  if (quantity === 0) return null;

                  return (
                    <Box
                      key={item.foodId}
                      sx={{
                        py: 0.75,
                        borderTop: `1px solid ${tokens.border}`,
                      }}
                    >
                      <Typography sx={{ fontSize: 11, fontWeight: 700 }}>
                        {item.name}
                      </Typography>

                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 1,
                          mt: 0.5,
                        }}
                      >
                        <Typography
                          sx={{ fontSize: 10, color: "text.secondary" }}
                        >
                          {quantity.toLocaleString("fa-IR")} عدد باقی‌مانده
                        </Typography>

                        <TextField
                          select
                          size="small"
                          defaultValue=""
                          disabled={bills.every(
                            (bill) => bill.payments.length > 0,
                          )}
                          onChange={(event) => {
                            const billId = Number(event.target.value);

                            if (billId) {
                              updateAllocation(billId, item.foodId, 1);
                            }
                          }}
                          sx={{
                            width: 120,
                            ...compactFieldSx,
                          }}
                        >
                          <MenuItem value="" disabled>
                            انتخاب فاکتور
                          </MenuItem>

                          {bills.map((bill, index) => (
                            <MenuItem
                              key={bill.id}
                              value={bill.id}
                              disabled={bill.payments.length > 0}
                            >
                              {getBillName(bill, index)}
                            </MenuItem>
                          ))}
                        </TextField>
                      </Box>
                    </Box>
                  );
                })}

                {!hasUnassignedItems && (
                  <Typography sx={{ fontSize: 11, color: "success.main" }}>
                    تمام محصولات تخصیص داده شده‌اند.
                  </Typography>
                )}
              </Box>

              {/* Tax */}
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: "15px",
                  bgcolor: "background.paper",
                  border: `1px solid ${tokens.border}`,
                }}
              >
                <Typography sx={{ fontSize: 13, fontWeight: 800, mb: 1 }}>
                  تنظیمات مالیات
                </Typography>

                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  label="نرخ مالیات (%)"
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

              {/* Final summary */}
              <Box
                sx={{
                  p: 1.75,
                  borderRadius: "16px",
                  bgcolor: tokens.ink,
                  color: "common.white",
                  boxShadow: "0 6px 18px rgba(8,30,28,0.15)",
                }}
              >
                <Typography sx={{ fontSize: 13, fontWeight: 800, mb: 1.5 }}>
                  خلاصه تسویه
                </Typography>

                <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  <Box
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography
                      sx={{ fontSize: 11, color: "rgba(255,255,255,0.65)" }}
                    >
                      مجموع فاکتورها
                    </Typography>
                    <Typography sx={{ fontSize: 11, fontWeight: 700 }}>
                      {formatPrice(totalAmount)}
                    </Typography>
                  </Box>

                  <Box
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography
                      sx={{ fontSize: 11, color: "rgba(255,255,255,0.65)" }}
                    >
                      پرداخت شده
                    </Typography>
                    <Typography sx={{ fontSize: 11, fontWeight: 700 }}>
                      {formatPrice(totalPaid)}
                    </Typography>
                  </Box>

                  <Divider sx={{ borderColor: "rgba(255,255,255,0.18)" }} />

                  <Typography
                    sx={{ fontSize: 10, color: "rgba(255,255,255,0.65)" }}
                  >
                    مانده کل
                  </Typography>

                  <Typography
                    sx={{
                      fontSize: 21,
                      fontWeight: 900,
                      color: tokens.accent,
                    }}
                  >
                    {formatPrice(totalRemaining)}
                  </Typography>
                </Box>

                {allItemsAssigned && allBillsPaid && totalAmount > 0 && (
                  <Chip
                    size="small"
                    color="success"
                    label="تمام فاکتورها تسویه شده‌اند"
                    sx={{ mt: 1.5 }}
                  />
                )}
              </Box>
            </Box>
          </Box>
        </DialogContent>

        <Divider />

        <DialogActions
          sx={{
            px: 2,
            py: 1.25,
            justifyContent: "space-between",
          }}
        >
          <Button color="inherit" onClick={onClose}>
            بستن
          </Button>

          <Button
            variant="contained"
            disabled={!allItemsAssigned || !allBillsPaid || totalAmount <= 0}
            onClick={onClose}
            sx={{
              borderRadius: "10px",
              px: 3,
              fontWeight: 800,
            }}
          >
            تکمیل تسویه
          </Button>
        </DialogActions>
      </Dialog>

      {/* Payment dialog */}
      <Dialog
        open={paymentBillId !== null}
        onClose={() => setPaymentBillId(null)}
        fullWidth
        maxWidth="xs"
        slotProps={{
          paper: {
            sx: {
              direction: "rtl",
              borderRadius: "18px",
              backgroundImage: "none",
            },
          },
        }}
      >
        <DialogTitle sx={{ fontSize: 16, fontWeight: 800 }}>
          ثبت پرداخت
        </DialogTitle>

        <DialogContent>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              pt: 1,
            }}
          >
            <TextField
              fullWidth
              size="small"
              type="number"
              label="مبلغ پرداخت"
              value={paymentAmount}
              onChange={(event) => setPaymentAmount(event.target.value)}
              slotProps={{
                htmlInput: {
                  min: 1,
                },
              }}
            />

            <TextField
              select
              fullWidth
              size="small"
              label="روش پرداخت"
              value={paymentMethod}
              onChange={(event) =>
                setPaymentMethod(event.target.value as PaymentMethod)
              }
            >
              <MenuItem value="card">کارت</MenuItem>
              <MenuItem value="cash">نقدی</MenuItem>
            </TextField>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 2, pb: 2 }}>
          <Button color="inherit" onClick={() => setPaymentBillId(null)}>
            انصراف
          </Button>

          <Button
            variant="contained"
            onClick={addPayment}
            disabled={
              !paymentAmount ||
              !Number.isFinite(Number(paymentAmount)) ||
              Number(paymentAmount) <= 0 ||
              Number(paymentAmount) >
                (bills.find((bill) => bill.id === paymentBillId)
                  ? getRemaining(
                      bills.find((bill) => bill.id === paymentBillId)!,
                    )
                  : 0)
            }
          >
            ثبت پرداخت
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default SettlementDialog;
