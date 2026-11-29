import FoodBox from "../../shared/components/sidebar/FoodBox";
import { categories } from "../../data/categories";
import type { Category } from "../../shared/types/Category";

interface Props {
  selectedCategoryId: Category["id"] | null;
  handleSelectCategory: (category: Category) => void;
}

const Categories = ({ selectedCategoryId, handleSelectCategory }: Props) => {
  return (
    <FoodBox
      handleSelectItem={handleSelectCategory}
      items={categories}
      type="categories"
      selectedItemId={selectedCategoryId}
    />
  );
};

export default Categories;
