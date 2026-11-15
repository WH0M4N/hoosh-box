import { Box, Typography } from "@mui/material";

const DashboardPage = () => {
  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700 }}>
        داشبورد
      </Typography>

      <Typography color="text.secondary">
        خوش آمدید! اینجا نمای کلی کافه شماست.
      </Typography>
    </Box>
  );
};

export default DashboardPage;
