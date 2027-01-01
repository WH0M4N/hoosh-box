import {
  AccountBalanceRounded,
  ArrowBackRounded,
  Inventory2Rounded,
  PointOfSaleRounded,
} from "@mui/icons-material";
import {
  Box,
  ButtonBase,
  Container,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router";
import { tokens } from "../../ui/tokens";

const modules = [
  {
    id: "orders",
    title: "مدیریت سفارشات",
    subtitle: "Orders Management",
    description:
      "مدیریت سفارش‌ها، میزها، آیتم‌های سفارش و فرآیند پرداخت مشتریان.",
    features: ["ثبت سفارش", "مدیریت میزها", "تسویه حساب"],
    path: "/orders",
    icon: PointOfSaleRounded,
    status: "فعال",
    color: tokens.brand,
    softColor: tokens.brandSoft,
    available: true,
  },
  {
    id: "warehouse",
    title: "مدیریت انبار",
    subtitle: "Warehouse Management",
    description:
      "کنترل موجودی مواد اولیه، مدیریت کالاها و پیگیری ورود و خروج انبار.",
    features: ["موجودی کالا", "مواد اولیه", "گردش انبار"],
    path: "/warehouse",
    icon: Inventory2Rounded,
    status: "به‌زودی",
    color: "#9A7029",
    softColor: "#F7EFDE",
    available: false,
  },
  {
    id: "accounting",
    title: "حسابداری",
    subtitle: "Accounting",
    description:
      "مدیریت تراکنش‌های مالی، بررسی درآمد و هزینه‌ها و گزارش‌های مالی.",
    features: ["گزارش مالی", "درآمد و هزینه", "تراکنش‌ها"],
    path: "/accounting",
    icon: AccountBalanceRounded,
    status: "به‌زودی",
    color: "#567C75",
    softColor: "#E8EFED",
    available: false,
  },
];

const Home = () => {
  return (
    <Box
      sx={{
        minHeight: "100dvh",
        bgcolor: tokens.canvas,
        direction: "rtl",
        py: { xs: 3, md: 5 },
        px: { xs: 2, md: 4 },
      }}
    >
      <Container maxWidth="lg" disableGutters>
        {/* Header */}
        <Stack
          direction="row"
          sx={{
            mb: { xs: 5, md: 8 },
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Stack
            direction="row"
            sx={{
              alignItems: "center",
              gap: 1.5,
            }}
          >
            <Box
              sx={{
                width: 46,
                height: 46,
                borderRadius: 2.5,
                bgcolor: tokens.brand,
                color: "#FFFFFF",
                display: "grid",
                placeItems: "center",
              }}
            >
              <PointOfSaleRounded sx={{ fontSize: 27 }} />
            </Box>

            <Box>
              <Typography
                sx={{
                  fontSize: 20,
                  fontWeight: 800,
                  color: tokens.ink,
                  lineHeight: 1.5,
                }}
              >
                هوش‌باکس
              </Typography>

              <Typography
                sx={{
                  fontSize: 11,
                  color: tokens.textMuted,
                  letterSpacing: 1,
                }}
              >
                HOOSH BOX
              </Typography>
            </Box>
          </Stack>

          <Box
            sx={{
              display: { xs: "none", sm: "flex" },
              alignItems: "center",
              gap: 1,
              px: 2,
              py: 1,
              border: `1px solid ${tokens.border}`,
              borderRadius: 2,
              bgcolor: tokens.surface,
            }}
          >
            <Box
              sx={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                bgcolor: tokens.free,
              }}
            />

            <Typography
              sx={{
                fontSize: 12,
                fontWeight: 500,
                color: tokens.textMuted,
              }}
            >
              محیط مدیریت کسب‌وکار
            </Typography>
          </Box>
        </Stack>

        {/* Welcome section */}
        <Box sx={{ mb: 5 }}>
          <Typography
            sx={{
              fontSize: { xs: 25, md: 34 },
              fontWeight: 800,
              color: tokens.ink,
              mb: 1,
            }}
          >
            به هوش‌باکس خوش آمدید
          </Typography>

          <Typography
            sx={{
              fontSize: { xs: 13, md: 15 },
              color: tokens.textMuted,
              lineHeight: 2,
              maxWidth: 580,
            }}
          >
            برای شروع، بخش موردنظر خود را انتخاب کنید و مدیریت کسب‌وکار خود را
            از یک محیط یکپارچه ادامه دهید.
          </Typography>
        </Box>

        {/* Section heading */}
        <Stack
          direction="row"
          sx={{
            mb: 2.5,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Typography
            sx={{
              fontSize: 16,
              fontWeight: 700,
              color: tokens.text,
            }}
          >
            بخش‌های مدیریتی
          </Typography>

          <Typography
            sx={{
              fontSize: 12,
              color: tokens.textMuted,
            }}
          >
            ۳ ماژول اصلی
          </Typography>
        </Stack>

        {/* Module cards */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "repeat(2, minmax(0, 1fr))",
              lg: "repeat(3, minmax(0, 1fr))",
            },
            gap: 2.5,
          }}
        >
          {modules.map((module) => {
            const Icon = module.icon;

            return (
              <ButtonBase
                key={module.id}
                component={RouterLink}
                to={module.path}
                disabled={!module.available}
                focusRipple
                sx={{
                  display: "block",
                  width: "100%",
                  textAlign: "right",
                  borderRadius: 3,
                  ...(!module.available && {
                    cursor: "not-allowed",
                  }),
                  "&:hover .module-card": {
                    borderColor: module.available
                      ? module.color
                      : tokens.border,
                    transform: module.available ? "translateY(-4px)" : "none",
                    boxShadow: module.available
                      ? "0 12px 28px rgba(16, 59, 55, 0.09)"
                      : "none",
                  },
                  "&:focus-visible": {
                    outline: `2px solid ${tokens.accent}`,
                    outlineOffset: 4,
                  },
                }}
              >
                <Paper
                  className="module-card"
                  elevation={0}
                  sx={{
                    height: "100%",
                    minHeight: 290,
                    p: 3,
                    borderRadius: 3,
                    border: `1px solid ${tokens.border}`,
                    bgcolor: tokens.surface,
                    display: "flex",
                    flexDirection: "column",
                    transition: "all 180ms ease",
                    opacity: module.available ? 1 : 0.78,
                  }}
                >
                  {/* Icon and status */}
                  <Stack
                    direction="row"
                    sx={{
                      mb: 3,
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Box
                      sx={{
                        width: 54,
                        height: 54,
                        borderRadius: 2.5,
                        bgcolor: module.softColor,
                        color: module.color,
                        display: "grid",
                        placeItems: "center",
                      }}
                    >
                      <Icon sx={{ fontSize: 29 }} />
                    </Box>

                    <Box
                      sx={{
                        px: 1.5,
                        py: 0.6,
                        borderRadius: 1.5,
                        bgcolor: module.available ? tokens.freeSoft : "#F0F1EF",
                        color: module.available
                          ? tokens.free
                          : tokens.textMuted,
                      }}
                    >
                      <Typography sx={{ fontSize: 11, fontWeight: 700 }}>
                        {module.status}
                      </Typography>
                    </Box>
                  </Stack>

                  {/* Title and description */}
                  <Typography
                    sx={{
                      fontSize: 19,
                      fontWeight: 750,
                      color: tokens.ink,
                      mb: 0.4,
                    }}
                  >
                    {module.title}
                  </Typography>

                  <Typography
                    sx={{
                      fontSize: 10.5,
                      fontWeight: 600,
                      color: module.color,
                      mb: 1.5,
                      letterSpacing: 0.4,
                    }}
                  >
                    {module.subtitle}
                  </Typography>

                  <Typography
                    sx={{
                      fontSize: 12.5,
                      lineHeight: 2,
                      color: tokens.textMuted,
                      minHeight: 50,
                    }}
                  >
                    {module.description}
                  </Typography>

                  {/* Features */}
                  <Stack
                    direction="row"
                    sx={{ mt: 2.5, flexWrap: "wrap", gap: 0.8 }}
                  >
                    {module.features.map((feature) => (
                      <Box
                        key={feature}
                        sx={{
                          px: 1.2,
                          py: 0.6,
                          bgcolor: "#F5F7F5",
                          borderRadius: 1.2,
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: 10.5,
                            color: tokens.textMuted,
                            fontWeight: 500,
                          }}
                        >
                          {feature}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>

                  {/* Navigation footer */}
                  <Box sx={{ flexGrow: 1 }} />

                  <Stack
                    direction="row"
                    sx={{
                      mt: 3,
                      pt: 2,
                      borderTop: `1px solid ${tokens.border}`,
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: module.available
                          ? module.color
                          : tokens.textMuted,
                      }}
                    >
                      {module.available ? "ورود به بخش" : "در حال آماده‌سازی"}
                    </Typography>

                    <ArrowBackRounded
                      sx={{
                        fontSize: 19,
                        color: module.available
                          ? module.color
                          : tokens.textMuted,
                      }}
                    />
                  </Stack>
                </Paper>
              </ButtonBase>
            );
          })}
        </Box>

        {/* Footer */}
        <Box
          sx={{
            mt: 5,
            pt: 2.5,
            borderTop: `1px solid ${tokens.border}`,
          }}
        >
          <Typography
            sx={{
              fontSize: 11,
              color: tokens.textMuted,
              textAlign: "center",
            }}
          >
            HOOSH BOX · Integrated Business Management
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Home;
