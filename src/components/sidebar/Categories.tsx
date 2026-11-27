import FoodBox from "../../shared/components/sidebar/FoodBox";
import { categories } from "../../data/categories";
import type { Category } from "../../shared/types/Category";

interface Props {
  selectedCategory: Category | null;
  handleSelectCategory: (category: Category) => void;
}

const Categories = ({ selectedCategory, handleSelectCategory }: Props) => {
  return (
    <FoodBox
      handleSelectItem={handleSelectCategory}
      items={categories}
      type="categories"
      selectedItem={selectedCategory}
      height={380}
    />
  );
};

export default Categories;
