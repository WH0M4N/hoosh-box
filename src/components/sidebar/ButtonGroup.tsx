import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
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
      <Stack
        direction="row"
        sx={{
          width: "100%",
          alignItems: "stretch",
          gap: 1,
        }}
      >
        <Tooltip title="بستن پنل">
          <IconButton
            sx={{
              p: 1,
              width: 44,
              minWidth: 44,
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
                width: 25,
                height: 25,
                rotate: "180deg",
              }}
            />
          </IconButton>
        </Tooltip>

        <Button
          fullWidth
          sx={{
            p: 1,
            minWidth: 0,
            borderRadius: "10px",
            bgcolor: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "grey.50",
            fontSize: 12,
            fontWeight: 500,
            whiteSpace: "nowrap",
            "&:hover": {
              bgcolor: "rgba(255,255,255,0.15)",
            },
          }}
        >
          مشاهده فاکتور
        </Button>

        <Button
          fullWidth
          variant="contained"
          color="secondary"
          sx={{
            minWidth: 0,
            borderRadius: "10px",
            px: 1,
            fontSize: 13,
            fontWeight: 700,
            whiteSpace: "nowrap",
            boxShadow: "none",
            "&:hover": {
              boxShadow: "none",
            },
          }}
        >
          تسویه
        </Button>
      </Stack>
    </Box>
  );
};

export default ButtonGroup;
