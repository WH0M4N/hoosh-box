import { Box, Typography } from "@mui/material";

import type { Food } from "../../shared/types/Category";
import FoodBox from "../../shared/components/sidebar/FoodBox";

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
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "14px",
          bgcolor: "primary.dark",
          border: "1px solid rgba(255,255,255,0.1)",
          p: 2,
        }}
      >
        <Typography
          sx={{ color: "text.secondary", textAlign: "center", fontSize: 14 }}
        >
          محصولی برای نمایش وجود ندارد
        </Typography>
      </Box>
    );
  }

  return (
    <FoodBox handleSelectItem={handleSelectedFood} items={foods} type="foods" />
  );
};

export default Foods;
