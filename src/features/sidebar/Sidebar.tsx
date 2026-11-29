import { Box } from "@mui/material";
import { useState } from "react";

import Categories from "../../components/sidebar/Categories";
import ButtonGroup from "../../components/sidebar/ButtonGroup";
import Foods from "../../components/sidebar/Foods";

import type { Category, Food } from "../../shared/types/Category";
import { categories } from "../../data/categories";

const Sidebar = () => {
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

  const handleSelectFood = (food: Food) => {
    // Connect this to your order state when implementing the bill.
    // For example: addFoodToOrder(food);
  };

  return (
    <Box
      sx={{
        direction: "rtl",
        width: "100%",
        height: "100%",
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        bgcolor: "primary.main",
        borderRadius: "16px",
        m: "4px 4px 4px 0px",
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

      <Foods foods={selectedFoods} handleSelectedFood={handleSelectFood} />
    </Box>
  );
};

export default Sidebar;
