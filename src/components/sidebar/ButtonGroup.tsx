import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import { Tooltip } from "@mui/material";

const ButtonGroup = () => {
  return (
    <Box
      sx={{
        width: "100%",
        p: 0.75,
        borderRadius: "14px",
        bgcolor: "primary.dark",
        border: "1px solid rgba(255,255,255,0.1)",
        boxShadow: "0 3px 10px rgba(0,0,0,0.12)",
      }}
    >
      <Stack spacing={1}>
        {/* Main action */}
        <Button
          fullWidth
          variant="contained"
          color="secondary"
          sx={{
            minHeight: 44,
            borderRadius: "10px",
            fontSize: 13,
            fontWeight: 700,
            boxShadow: "none",
            "&:hover": {
              boxShadow: "none",
            },
          }}
        >
          تسویه
        </Button>

        {/* View bill */}
        <Button
          fullWidth
          startIcon={<ReceiptLongOutlinedIcon />}
          sx={{
            minHeight: 42,
            borderRadius: "10px",
            bgcolor: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "grey.50",
            fontSize: 12,
            fontWeight: 500,
            "& .MuiButton-startIcon": {
              ml: 1,
              mr: 0,
            },
            "&:hover": {
              bgcolor: "rgba(255,255,255,0.15)",
            },
          }}
        >
          مشاهده فاکتور فعلی
        </Button>

        {/* Secondary actions */}
        <Stack direction="row-reverse" sx={{ gap: 1 }}>
          <Button
            fullWidth
            startIcon={<PrintOutlinedIcon />}
            sx={{
              minHeight: 40,
              minWidth: 0,
              borderRadius: "10px",
              bgcolor: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "grey.50",
              fontSize: 11.5,
              fontWeight: 500,
              whiteSpace: "nowrap",
              "& .MuiButton-startIcon": {
                ml: 0.5,
                mr: 0,
              },
              "&:hover": {
                bgcolor: "rgba(255,255,255,0.15)",
              },
            }}
          >
            چاپ فاکتور
          </Button>

          <Tooltip title="بستن پنل">
            <IconButton
              sx={{
                p: 1,
                width: 42,
                minWidth: 42,
                borderRadius: "10px",
                color: "grey.50",
                bgcolor: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.1)",
                "&:hover": {
                  bgcolor: "rgba(255,255,255,0.15)",
                },
              }}
            >
              <ChevronLeftIcon
                sx={{
                  width: 24,
                  height: 24,
                  rotate: "180deg",
                }}
              />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>
    </Box>
  );
};

export default ButtonGroup;
