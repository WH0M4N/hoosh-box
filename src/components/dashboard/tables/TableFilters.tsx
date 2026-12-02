import { Box, ButtonBase, Typography } from "@mui/material";
import type { CafeSection } from "../../../types/tables";

interface Props {
  sections: CafeSection[];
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
      sx={{
        width: { xs: "100%", md: 132 },
        flexShrink: 0,
        display: "flex",
        flexDirection: { xs: "row", md: "column" },
        gap: 0.75,
        overflowX: { xs: "auto", md: "hidden" },
        overflowY: { xs: "hidden", md: "auto" },
        pb: { xs: 1, md: 0 },
        pr: { xs: 0, md: 0.75 },
        scrollbarWidth: "thin",
        "&::-webkit-scrollbar": {
          width: 4,
          height: 4,
        },
        "&::-webkit-scrollbar-thumb": {
          bgcolor: "grey.300",
          borderRadius: 10,
        },
      }}
    >
      {sections.map((section) => {
        const isSelected = selectedSectionId === section.id;

        return (
          <ButtonBase
            key={section.id}
            onClick={() => onSectionChange(section.id)}
            sx={{
              width: { xs: "auto", md: "100%" },
              minWidth: { xs: 112, md: 0 },
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
              px: 1.25,
              py: 1.25,
              borderRadius: 2,
              border: "1px solid",
              borderColor: isSelected ? "primary.main" : "transparent",
              bgcolor: isSelected ? "primary.light" : "grey.100",
              color: isSelected ? "primary.dark" : "text.primary",
              transition: "all 150ms ease",
              "&:hover": {
                bgcolor: isSelected ? "primary.light" : "action.hover",
              },
            }}
          >
            <Typography
              variant="body2"
              sx={{
                fontWeight: isSelected ? 700 : 500,
                whiteSpace: "nowrap",
              }}
            >
              {section.name}
            </Typography>

            <Box
              sx={{
                minWidth: 24,
                height: 24,
                px: 0.5,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                borderRadius: 1.5,
                bgcolor: isSelected ? "primary.main" : "action.selected",
                color: isSelected ? "primary.contrastText" : "text.primary",
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                {section.tableCount}
              </Typography>
            </Box>
          </ButtonBase>
        );
      })}
    </Box>
  );
};

export default TableFilters;
