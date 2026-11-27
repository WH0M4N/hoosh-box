import type { Food } from "../../shared/types/Category";
import FoodBox from "../../shared/components/sidebar/FoodBox";

interface Props {
  foods: Food[];
  handleSelectedFood: (food: Food) => void;
  selectedFood: Food | null;
}

const Foods = ({ foods, handleSelectedFood, selectedFood }: Props) => {
  return (
    <FoodBox
      handleSelectItem={handleSelectedFood}
      height={320}
      items={foods}
      selectedItem={selectedFood}
      type="foods"
    />
  );
};

export default Foods;
