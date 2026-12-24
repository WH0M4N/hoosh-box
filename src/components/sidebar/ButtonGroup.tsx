import { Box, IconButton, Tooltip } from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import { calm, focusRing } from "../../ui/tokens";

const ButtonGroup = () => (
  <Box sx={{ flexShrink: 0 }}>
    <Tooltip title="بستن پنل">
      <span>
        <IconButton
          aria-label="بستن پنل"
          disabled
          sx={{
            width: 42,
            height: 42,
            borderRadius: "12px",
            color: "rgba(255,255,255,0.9)",
            bgcolor: "rgba(255,255,255,0.07)",
            border: "1px solid rgba(255,255,255,0.12)",
            "&.Mui-disabled": {
              color: "rgba(255,255,255,0.65)",
            },
            ...focusRing,
            ...calm,
          }}
        >
          <ChevronLeftIcon sx={{ rotate: "180deg" }} />
        </IconButton>
      </span>
    </Tooltip>
  </Box>
);

export default ButtonGroup;
