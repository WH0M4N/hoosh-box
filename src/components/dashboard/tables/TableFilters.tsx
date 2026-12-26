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
}: Props) => (
  <Box
    role="tablist"
    sx={{
      width: { xs: "100%", md: 136 },
      flexShrink: 0,
      display: "flex",
      flexDirection: { xs: "row", md: "column" },
      gap: 0.5,
      overflow: "auto",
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
            flexShrink: 0,
            minWidth: { xs: 112, md: 0 },
            minHeight: 34,
            px: 1.25,
            gap: 1,
            justifyContent: "space-between",
            borderRadius: "8px",
            color: isSelected ? "common.white" : tokens.text,
            bgcolor: isSelected ? tokens.brand : "transparent",
            "&:hover": {
              bgcolor: isSelected ? tokens.brand : tokens.brandSoft,
            },
            ...focusRing,
            ...calm,
          }}
        >
          <Typography
            component="span"
            sx={{
              fontSize: 13,
              fontWeight: isSelected ? 800 : 500,
              whiteSpace: "nowrap",
            }}
          >
            {section.name}
          </Typography>
          <Typography component="span" sx={{ fontSize: 12, opacity: 0.7 }}>
            {fa(section.tableCount)}
          </Typography>
        </ButtonBase>
      );
    })}
  </Box>
);

export default TableFilters;
