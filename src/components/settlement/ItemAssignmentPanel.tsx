import type { ReactNode } from "react";
import { Box, ButtonBase, Chip, Typography } from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import { alpha } from "@mui/material/styles";
import type { OrderItem } from "../../types/orders";
import type { Bill } from "../../types/settlement";
import { tokens } from "../../ui/tokens";
import {
  formatNumber,
  getBillDisplayName,
  getBillColor,
} from "../../utils/settlement.helpers";

interface ItemAssignmentPanelProps {
  items: OrderItem[];
  bills: Bill[];
  unassignedQuantities: Record<number, number>;
  unassignedQuantityTotal: number;
  allItemsAssigned: boolean;
  onAssign: (billId: number, foodId: number) => void;
  onAssignAll: (billId: number) => void;
}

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
      border: `1px solid ${alpha(tokens.ink, 0.1)}`,
      bgcolor: "background.paper",
      transition: "transform .12s ease, background-color .15s ease",
      "&:active:not(.Mui-disabled)": {
        transform: "scale(0.97)",
      },
      "&:hover": {
        borderColor: color,
        bgcolor: alpha(color, 0.1),
      },
      "&.Mui-disabled": {
        opacity: 0.35,
      },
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

const Panel = ({ children }: { children: ReactNode }) => (
  <Box
    sx={{
      p: 2,
      bgcolor: "background.paper",
      border: `1px solid ${alpha(tokens.ink, 0.1)}`,
      borderRadius: "18px",
      boxShadow: `0 1px 2px ${alpha(tokens.ink, 0.06)}, 0 12px 26px -16px ${alpha(tokens.ink, 0.3)}`,
    }}
  >
    {children}
  </Box>
);

const ItemAssignmentPanel = ({
  items,
  bills,
  unassignedQuantities,
  unassignedQuantityTotal,
  allItemsAssigned,
  onAssign,
  onAssignAll,
}: ItemAssignmentPanelProps) => {
  const hasUnassignedItems = unassignedQuantityTotal > 0;

  return (
    <Panel>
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
          <Typography sx={{ fontWeight: 800, fontSize: 14 }}>
            محصولات سفارش
          </Typography>

          <Typography sx={{ fontSize: 11, color: "text.secondary", mt: 0.25 }}>
            برای هر محصول، فاکتور مورد نظر را انتخاب کنید.
          </Typography>
        </Box>

        <Chip
          size="small"
          icon={allItemsAssigned ? <CheckCircleRoundedIcon /> : undefined}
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
          }}
        />
      </Box>

      {/* Assign all remaining products to one bill */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 0.75,
          pb: 1.25,
          borderBottom: `1px solid ${alpha(tokens.ink, 0.1)}`,
        }}
      >
        <Typography sx={{ fontSize: 11.5, color: "text.secondary", ml: 0.5 }}>
          همه باقی‌مانده‌ها به:
        </Typography>

        {bills.map((bill, index) => (
          <BillChip
            key={bill.id}
            label={getBillDisplayName(bill, index)}
            color={getBillColor(bill)}
            disabled={bill.payments.length > 0 || !hasUnassignedItems}
            onClick={() => onAssignAll(bill.id)}
          />
        ))}
      </Box>

      <Box sx={{ maxHeight: 280, overflowY: "auto" }}>
        {items.map((item, itemIndex) => {
          const remaining = unassignedQuantities[item.foodId] ?? 0;
          const done = remaining === 0;
          const assigned = item.quantity - remaining;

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
                  itemIndex === 0
                    ? "none"
                    : `1px dashed ${alpha(tokens.ink, 0.1)}`,
              }}
            >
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
                    {formatNumber(assigned)} از {formatNumber(item.quantity)}
                  </Typography>
                </Box>

                {/* Allocation distribution bar */}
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
                    const quantity = bill.allocations[item.foodId] ?? 0;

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
                      }}
                    />
                  )}
                </Box>
              </Box>

              {/* Assign one unit to a selected bill */}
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
                    label={getBillDisplayName(bill, index)}
                    color={getBillColor(bill)}
                    disabled={bill.payments.length > 0 || done}
                    onClick={() => onAssign(bill.id, item.foodId)}
                  />
                ))}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Panel>
  );
};

export default ItemAssignmentPanel;
