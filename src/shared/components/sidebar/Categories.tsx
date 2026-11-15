import { Box, Typography } from "@mui/material";
import type { Category } from "../../types/Category";

interface Props {
  categories: Category[];
  selectedCategory: Category | null;
  handleSelectCategory: (category: Category) => void;
}

const Categories = ({
  categories,
  selectedCategory,
  handleSelectCategory,
}: Props) => {
  return (
    <Box
      sx={{
        mt: 2,
        height: 380,
        overflowY: "auto",
        overflowX: "hidden",
        p: 1,
        borderRadius: "14px",
        bgcolor: "primary.dark",
        "&::-webkit-scrollbar": {
          width: "5px",
        },
        "&::-webkit-scrollbar-thumb": {
          bgcolor: "#899690",
          borderRadius: "10px",
        },
        "&::-webkit-scrollbar-track": {
          bgcolor: "transparent",
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-start",
          gap: 1.2,
        }}
      >
        {categories.map((category) => (
          <Box
            onClick={() => handleSelectCategory(category)}
            key={category.id}
            sx={{
              flexGrow: 0,
              flexShrink: 0,
              height: 45,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 0.5,
              p: 1,
              borderRadius: "14px",
              bgcolor: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.1)",
              boxShadow: "0 3px 8px rgba(0,0,0,0.08)",
              transition: "all 180ms ease",
              cursor: "pointer",
              "&:hover": {
                bgcolor: "rgba(255,255,255,0.15)",
                borderColor: "secondary.main",
                transform: "translateY(-3px)",
                boxShadow: "0 6px 14px rgba(0,0,0,0.15)",
              },
              ...(selectedCategory?.id === category?.id && {
                bgcolor: "rgba(255,255,255,0.15)",
                borderColor: "secondary.main",
                transform: "translateY(-3px)",
                boxShadow: "0 6px 14px rgba(0,0,0,0.15)",
              }),
            }}
          >
            <Typography
              sx={{
                color: "grey.50",
                fontSize: 16,
                fontWeight: 600,
                textAlign: "center",
              }}
            >
              {category.name}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default Categories;
