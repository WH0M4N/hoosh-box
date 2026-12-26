import { useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { focusRing, tokens } from "../../../ui/tokens";

interface Props {
  defaultName: string;
  customName?: string;
  /** An empty string restores the default name. */
  onRename: (name: string) => void;
}

const TableTitle = ({ defaultName, customName, onRename }: Props) => {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");

  const save = (name: string) => {
    onRename(name.trim());
    setOpen(false);
  };

  return (
    <Stack direction="row" sx={{ alignItems: "center", gap: 0.5, minWidth: 0 }}>
      <Typography
        noWrap
        sx={{ fontSize: 15, fontWeight: 900, color: tokens.text }}
      >
        {customName || defaultName}
      </Typography>
      {customName && (
        <Typography noWrap sx={{ fontSize: 11.5, color: tokens.textMuted }}>
          ({defaultName})
        </Typography>
      )}
      <Tooltip title="تغییر نام میز">
        <IconButton
          size="small"
          aria-label="تغییر نام میز"
          onClick={() => {
            setDraft(customName ?? "");
            setOpen(true);
          }}
          sx={{ color: tokens.brand, ...focusRing }}
        >
          <EditOutlinedIcon sx={{ fontSize: 17 }} />
        </IconButton>
      </Tooltip>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="xs"
        dir="rtl"
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            save(draft);
          }}
        >
          <DialogTitle sx={{ fontSize: 16, fontWeight: 900 }}>
            تغییر نام میز
          </DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              fullWidth
              value={draft}
              placeholder="نام مشتری"
              onChange={(event) => setDraft(event.target.value)}
              slotProps={{
                htmlInput: { maxLength: 30, "aria-label": "نام میز" },
              }}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            {customName && (
              <Button onClick={() => save("")}>نام پیش‌فرض</Button>
            )}
            <Button onClick={() => setOpen(false)}>انصراف</Button>
            <Button type="submit" variant="contained" disableElevation>
              ذخیره
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Stack>
  );
};

export default TableTitle;
