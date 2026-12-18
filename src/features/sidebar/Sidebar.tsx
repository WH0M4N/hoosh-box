import { Box } from "@mui/material";
import { useState } from "react";
import Categories from "../../components/sidebar/Categories";
import ButtonGroup from "../../components/sidebar/ButtonGroup";
import Foods from "../../components/sidebar/Foods";
import type { Category, Food } from "../../shared/types/Category";
import { categories } from "../../data/categories";
import { tokens } from "../../ui/tokens";

interface Props {
  onAddFood: (food: Food) => void;
  onOpenSettlement: () => void;
  onOpenSplit: () => void;
}

const Sidebar = ({ onAddFood, onOpenSettlement, onOpenSplit }: Props) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<
    Category["id"] | null
  >(categories[0]?.id ?? null);

  const selectedCategory = categories.find(
    (category) => category.id === selectedCategoryId,
  );

  const selectedFoods = selectedCategory?.foods ?? [];

  const handleSelectCategory = (category: Category) => {
    setSelectedCategoryId(category.id);
  };

  return (
    <Box
      component="aside"
      sx={{
        direction: "rtl",
        width: "100%",
        minHeight: 0,
        m: "4px",
        p: 1.5,
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
        overflow: "hidden",
        borderRadius: "20px",
        background: `linear-gradient(175deg, ${tokens.inkRaised} 0%, ${tokens.ink} 70%)`,
        boxShadow: "0 12px 32px rgba(8,30,28,0.32)",
      }}
    >
      <Categories
        selectedCategoryId={selectedCategoryId}
        handleSelectCategory={handleSelectCategory}
      />

      <Foods foods={selectedFoods} handleSelectedFood={onAddFood} />

      <ButtonGroup
        onOpenSettlement={onOpenSettlement}
        onOpenSplit={onOpenSplit}
      />
    </Box>
  );
};

export default Sidebar;
