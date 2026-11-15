import { Box, Button, IconButton, Stack } from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";

const Sidebar = () => {
  return (
    <Box
      sx={{
        direction: "rtl",
        width: "100%",
        bgcolor: "primary.main",
        borderRadius: "16px",
        m: "4px 4px 4px 0px",
        p: "8px 12px",
      }}
    >
      <Stack
        direction={"row"}
        spacing={1}
        sx={{ width: "100%", justifyContent: "center" }}
      >
        <IconButton
          sx={{
            p: 1,
            borderRadius: "0 12px 12px 0",
            border: "2px solid",
            borderColor: "grey.400",
          }}
        >
          <ChevronLeftIcon
            sx={{
              width: 30,
              height: 30,
              fontWeight: 600,
              color: "error.main",
              rotate: "180deg",
            }}
          />
        </IconButton>

        <Button
          sx={{
            p: 1,
            borderRadius: "0px",
            borderWidth: "2px 0 2px 0",
            borderStyle: "solid",
            borderColor: "grey.400",
            color: "grey.50",
            fontWeight: 300,
            m: "0 !important",
          }}
        >
          مشاهده فاکتور
        </Button>

        <Button
          sx={{
            p: 1,
            borderRadius: "14px 0px 0px 14px",
            border: "2px solid",
            borderColor: "grey.400",
            color: "grey.50",
            fontWeight: 300,
          }}
        >
          تسویه
        </Button>
      </Stack>
    </Box>
  );
};

export default Sidebar;
