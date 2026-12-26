import { useState } from "react";
import { Box, InputBase } from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import Categories from "../../components/sidebar/Categories";
import ButtonGroup from "../../components/sidebar/ButtonGroup";
import Foods from "../../components/sidebar/Foods";
import type { Category, Food } from "../../shared/types/Category";
import { categories } from "../../data/categories";
import { tokens } from "../../ui/tokens";

interface Props {
  onAddFood: (food: Food) => void;
  quantities?: Partial<Record<Food["id"], number>>;
}

/** Makes Arabic and Persian spellings of the same word match. */
const normalize = (text: string) =>
  text
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u200c\s]+/g, "")
    .toLowerCase();

const Sidebar = ({ onAddFood, quantities }: Props) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<
    Category["id"] | null
  >(categories[0]?.id ?? null);
  const [query, setQuery] = useState("");

  const term = normalize(query);

  // Searching looks through every category, not only the selected one.
  const foods: Food[] = term
    ? categories
        .flatMap((category) => category.foods ?? [])
        .filter((food) => normalize(food.name).includes(term))
    : (categories.find((category) => category.id === selectedCategoryId)
        ?.foods ?? []);

  const handleSelectCategory = (category: Category) => {
    setSelectedCategoryId(category.id);
    setQuery("");
  };

  return (
    <Box
      component="aside"
      sx={{
        direction: "rtl",
        minWidth: 0,
        minHeight: 0,
        m: "4px",
        p: 1.5,
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
        overflow: "hidden",
        borderRadius: "16px",
        bgcolor: tokens.ink,
      }}
    >
      <InputBase
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setQuery("");
        }}
        placeholder="جستجوی محصول"
        inputProps={{ "aria-label": "جستجوی محصول" }}
        startAdornment={
          <SearchRoundedIcon sx={{ fontSize: 20, opacity: 0.6 }} />
        }
        sx={{
          flexShrink: 0,
          height: 44,
          px: 1.5,
          gap: 1,
          borderRadius: "10px",
          fontSize: 14,
          color: "common.white",
          bgcolor: "rgba(0,0,0,0.22)",
          border: "1px solid rgba(255,255,255,0.12)",
          "&.Mui-focused": { borderColor: tokens.accent },
        }}
      />

      <Categories
        selectedCategoryId={term ? null : selectedCategoryId}
        handleSelectCategory={handleSelectCategory}
      />

      <Box
        sx={{ flexShrink: 0, height: "1px", bgcolor: "rgba(255,255,255,0.12)" }}
      />

      <Foods
        foods={foods}
        handleSelectedFood={onAddFood}
        quantities={quantities}
        emptyMessage={
          term ? "محصولی با این نام پیدا نشد" : "این دسته هنوز محصولی ندارد"
        }
      />

      <ButtonGroup />
    </Box>
  );
};

export default Sidebar;
