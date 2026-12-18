import { Box, ButtonBase, Typography } from "@mui/material";
import type { Section } from "../../../types/tables";
import { calm, fa, focusRing, thinScroll, tokens } from "../../../ui/tokens";

interface Props {
  sections: Section[];
  selectedSectionId: string;
  onSectionChange: (sectionId: string) => void;
}

const TableFilters = ({
  sections,
  selectedSectionId,
  onSectionChange,
}: Props) => {
  return (
    <Box
      role="tablist"
      sx={{
        width: { xs: "100%", md: 136 },
        flexShrink: 0,
        display: "flex",
        flexDirection: { xs: "row", md: "column" },
        gap: 0.75,
        overflowX: { xs: "auto", md: "hidden" },
        overflowY: { xs: "hidden", md: "auto" },
        pb: { xs: 1, md: 0 },
        ...thinScroll("#C3CFCC"),
      }}
    >
      {sections.map((section) => {
        const isSelected = selectedSectionId === section.id;

        return (
          <ButtonBase
            key={section.id}
            role="tab"
            aria-selected={isSelected}
            onClick={() => onSectionChange(section.id)}
            sx={{
              position: "relative",
              width: { xs: "auto", md: "100%" },
              minWidth: { xs: 112, md: 0 },
              flexShrink: 0,
              minHeight: 46,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
              px: 1.5,
              borderRadius: "12px",
              overflow: "hidden",
              color: isSelected ? "common.white" : tokens.text,
              bgcolor: isSelected ? tokens.brand : "#F3F7F6",
              transition: "background-color 150ms ease",
              "&:hover": {
                bgcolor: isSelected ? tokens.brand : tokens.brandSoft,
              },
              // saffron edge marks the active floor
              "&::before": {
                content: '""',
                position: "absolute",
                insetBlock: 8,
                insetInlineStart: 0,
                width: 4,
                borderRadius: 4,
                bgcolor: tokens.accent,
                opacity: isSelected ? 1 : 0,
              },
              ...focusRing,
              ...calm,
            }}
          >
            <Typography
              sx={{
                fontSize: 13.5,
                fontWeight: isSelected ? 800 : 600,
                whiteSpace: "nowrap",
              }}
            >
              {section.name}
            </Typography>

            <Typography
              sx={{
                fontSize: 12.5,
                fontWeight: 700,
                color: isSelected ? "rgba(255,255,255,0.8)" : tokens.textMuted,
              }}
            >
              {fa(section.tableCount)}
            </Typography>
          </ButtonBase>
        );
      })}
    </Box>
  );
};

export default TableFilters;
