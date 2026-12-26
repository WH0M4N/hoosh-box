import { Box, Typography } from "@mui/material";
import RestaurantMenuOutlinedIcon from "@mui/icons-material/RestaurantMenuOutlined";
import type { Food } from "../../shared/types/Category";
import FoodBox from "./FoodBox";

interface Props {
  foods: Food[];
  handleSelectedFood: (food: Food) => void;
  emptyMessage: string;
  quantities?: Partial<Record<Food["id"], number>>;
}

const Foods = ({
  foods,
  handleSelectedFood,
  emptyMessage,
  quantities,
}: Props) => {
  if (foods.length === 0) {
    return (
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 1,
          p: 2,
        }}
      >
        <RestaurantMenuOutlinedIcon sx={{ color: "rgba(255,255,255,0.45)" }} />
        <Typography
          sx={{
            color: "rgba(255,255,255,0.7)",
            textAlign: "center",
            fontSize: 14,
          }}
        >
          {emptyMessage}
        </Typography>
      </Box>
    );
  }

  return (
    <FoodBox
      type="foods"
      items={foods}
      handleSelectItem={handleSelectedFood}
      quantities={quantities}
    />
  );
};

export default Foods;
