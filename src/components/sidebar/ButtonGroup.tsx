import { Box, IconButton, Tooltip } from "@mui/material";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { calm, focusRing } from "../../ui/tokens";

interface Props {
  onClose?: () => void;
}

/** Renders nothing until closing the panel actually works. */
const ButtonGroup = ({ onClose }: Props) => {
  if (!onClose) return null;

  return (
    <Box sx={{ flexShrink: 0 }}>
      <Tooltip title="بستن پنل">
        <IconButton
          aria-label="بستن پنل"
          onClick={onClose}
          sx={{
            width: 42,
            height: 42,
            borderRadius: "10px",
            color: "rgba(255,255,255,0.9)",
            bgcolor: "rgba(255,255,255,0.07)",
            ...focusRing,
            ...calm,
          }}
        >
          <ChevronRightIcon />
        </IconButton>
      </Tooltip>
    </Box>
  );
};

export default ButtonGroup;
