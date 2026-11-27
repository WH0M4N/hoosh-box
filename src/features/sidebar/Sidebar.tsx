import { Box } from "@mui/material";
import Categories from "../../components/sidebar/Categories";
import ButtonGroup from "../../components/sidebar/ButtonGroup";
import Foods from "../../components/sidebar/Foods";
import { useState } from "react";
import type { Category, Food } from "../../shared/types/Category";
import { categories } from "../../data/categories";

const Sidebar = () => {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null,
  );
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const handleSelectCategory = (category: Category) =>
    setSelectedCategory(category);

  const handleSelectFood = (food: Food) => {
    setSelectedFood(food);
  };

  const selectedFoods =
    categories.find((category) => category.id === selectedCategory?.id)
      ?.foods ?? [];

  return (
    <Box
      sx={{
        direction: "rtl",
        width: "100%",
        bgcolor: "primary.main",
        borderRadius: "16px",
        m: "4px 4px 4px 0px",
        p: "8px 12px",
        boxShadow: "0px 0px 25px 7px black",
      }}
    >
      {/* Original actions - unchanged */}
      <ButtonGroup />

      {/* Categories container */}
      <Categories
        selectedCategory={selectedCategory}
        handleSelectCategory={handleSelectCategory}
      />
      <Foods
        foods={selectedFoods}
        handleSelectedFood={handleSelectFood}
        selectedFood={selectedFood}
      />
    </Box>
  );
};

export default Sidebar;
