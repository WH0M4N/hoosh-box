import { Box, Typography } from "@mui/material";
import RestaurantMenuOutlinedIcon from "@mui/icons-material/RestaurantMenuOutlined";

import type { Food } from "../../shared/types/Category";
import FoodBox from "./FoodBox";

interface Props {
  foods: Food[];
  handleSelectedFood: (food: Food) => void;
}

const Foods = ({ foods, handleSelectedFood }: Props) => {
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
          borderRadius: "16px",
          bgcolor: "rgba(0,0,0,0.2)",
          border: "1px dashed rgba(255,255,255,0.18)",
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
          این دسته هنوز محصولی ندارد
        </Typography>
      </Box>
    );
  }

  return (
    <FoodBox handleSelectItem={handleSelectedFood} items={foods} type="foods" />
  );
};

export default Foods;
