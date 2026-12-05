import { Box } from "@mui/material";
import { useState } from "react";

import Categories from "../../components/sidebar/Categories";
import ButtonGroup from "../../components/sidebar/ButtonGroup";
import Foods from "../../components/sidebar/Foods";

import type { Category, Food } from "../../shared/types/Category";
import { categories } from "../../data/categories";

interface Props {
  onAddFood: (food: Food) => void;
}

const Sidebar = ({ onAddFood }: Props) => {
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
      sx={{
        direction: "rtl",
        width: "100%",
        height: "auto",
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        bgcolor: "primary.main",
        borderRadius: "16px",
        m: "4px",
        p: "8px 12px",
        boxShadow: "0px 0px 15px 2px rgba(0,0,0,0.25)",
        gap: 1.5,
      }}
    >
      <ButtonGroup />

      <Categories
        selectedCategoryId={selectedCategoryId}
        handleSelectCategory={handleSelectCategory}
      />

      <Foods foods={selectedFoods} handleSelectedFood={onAddFood} />
    </Box>
  );
};

export default Sidebar;
