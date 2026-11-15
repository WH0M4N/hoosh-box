import { Box } from "@mui/material";
import ButtonGroup from "./ButtonGroup";
import { useState } from "react";
import Categories from "./Categories";
import type { Category } from "../../types/Category";

const categories = [
  {
    id: 1,
    name: "برگر",
    children: ["چیزبرگر", "دابل برگر", "چیکن برگر"],
  },
  {
    id: 2,
    name: "پیتزا",
    children: ["پیتزا مخصوص", "پیتزا پپرونی", "پیتزا مرغ"],
  },
  {
    id: 3,
    name: "پیش غذا",
    children: ["سیب زمینی", "ناگت", "قارچ سوخاری"],
  },
  {
    id: 4,
    name: "نوشیدنی سرد",
    children: ["موهیتو", "لیموناد", "آیس لاته"],
  },
  {
    id: 5,
    name: "نوشیدنی گرم",
    children: ["آمریکانو", "کاپوچینو", "اسپرسو"],
  },
  {
    id: 6,
    name: "دسر",
    children: ["چیزکیک", "براونی", "بستنی"],
  },
  {
    id: 7,
    name: "ساندویچ",
    children: ["ساندویچ مرغ", "ساندویچ کلاب", "ساندویچ تن ماهی"],
  },
  {
    id: 8,
    name: "سالاد",
    children: ["سالاد سزار", "سالاد یونانی", "سالاد فصل"],
  },
  {
    id: 9,
    name: "پاستا",
    children: ["آلفردو", "بولونز", "پستو"],
  },
  {
    id: 10,
    name: "سوپ",
    children: ["سوپ قارچ", "سوپ پیاز", "سوپ مرغ"],
  },
  {
    id: 11,
    name: "غذای ایرانی",
    children: ["چلوکباب", "قورمه سبزی", "قیمه"],
  },
  {
    id: 12,
    name: "غذای دریایی",
    children: ["ماهی قزل‌آلا", "میگو سوخاری", "سالمون"],
  },
  {
    id: 13,
    name: "صبحانه",
    children: ["املت", "نیمرو", "عدسی"],
  },
  {
    id: 14,
    name: "غذای رژیمی",
    children: ["سینه مرغ گریل", "کینوا", "توفو"],
  },
  {
    id: 15,
    name: "کودکانه",
    children: ["مینی برگر", "ناگت", "پیتزا کوچک"],
  },
  {
    id: 16,
    name: "دمنوش",
    children: ["بابونه", "آویشن", "نعنا"],
  },
  {
    id: 17,
    name: "آبمیوه",
    children: ["آب پرتقال", "آب سیب", "آب انار"],
  },
  {
    id: 18,
    name: "بسته ویژه",
    children: ["پکیج خانواده", "پکیج دو نفره", "پکیج مهمانی"],
  },
  {
    id: 19,
    name: "تاکو",
    children: ["تاکو گوشت", "تاکو مرغ", "تاکو سبزیجات"],
  },
  {
    id: 20,
    name: "رپ",
    children: ["رپ مرغ", "رپ فلافل", "رپ سبزیجات"],
  },
  {
    id: 21,
    name: "سیخ و کباب",
    children: ["کباب کوبیده", "جوجه کباب", "کباب برگ"],
  },
  {
    id: 22,
    name: "برنج و خورش",
    children: ["زرشک پلو", "باقالی پلو", "سبزی پلو"],
  },
  {
    id: 23,
    name: "نان و شیرینی",
    children: ["نان بربری", "نان سنگک", "کروسان"],
  },
  {
    id: 24,
    name: "بستنی",
    children: ["بستنی سنتی", "بستنی قیفی", "بستنی شکلاتی"],
  },
  {
    id: 25,
    name: "کیک و شیرینی",
    children: ["کیک شکلاتی", "کیک هویج", "تیرامیسو"],
  },
  {
    id: 26,
    name: "قهوه سرد",
    children: ["آیس آمریکانو", "آیس لاته", "کولد برو"],
  },
  {
    id: 27,
    name: "چای و دمنوش",
    children: ["چای سبز", "چای سیاه", "چای ترش"],
  },
  {
    id: 28,
    name: "اسموتی",
    children: ["اسموتی انبه", "اسموتی توت", "اسموتی موز"],
  },
  {
    id: 29,
    name: "میلک شیک",
    children: ["شکلات", "وانیل", "توت‌فرنگی"],
  },
];

const Sidebar = () => {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null,
  );
  const handleSelectCategory = (category: Category) =>
    setSelectedCategory(category);

  return (
    <Box
      sx={{
        direction: "rtl",
        width: "100%",
        bgcolor: "primary.main",
        borderRadius: "16px",
        m: "4px 4px 4px 0px",
        p: "8px 12px",
      }}
    >
      {/* Original actions - unchanged */}
      <ButtonGroup />

      {/* Categories container */}
      <Categories
        categories={categories}
        selectedCategory={selectedCategory}
        handleSelectCategory={handleSelectCategory}
      />
    </Box>
  );
};

export default Sidebar;
