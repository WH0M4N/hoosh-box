import type { Category, RecipeIngredient } from "../shared/types/Category";

// Quantities and price differences are sample values: check them with the kitchen.
const pantry = {
  bun: { id: "bun", name: "نان برگر", quantity: 1, unit: "piece" },
  patty: { id: "patty", name: "گوشت برگر", quantity: 150, unit: "g" },
  cheddar: { id: "cheddar", name: "پنیر چدار", quantity: 30, unit: "g" },
  lettuce: { id: "lettuce", name: "کاهو", quantity: 20, unit: "g" },
  tomato: { id: "tomato", name: "گوجه", quantity: 30, unit: "g" },
  pickle: { id: "pickle", name: "خیارشور", quantity: 20, unit: "g" },
  onion: { id: "onion", name: "پیاز", quantity: 15, unit: "g" },
  sauce: { id: "sauce", name: "سس مخصوص", quantity: 25, unit: "g" },
  chicken: { id: "chicken", name: "مرغ", quantity: 120, unit: "g" },
  mayo: { id: "mayo", name: "سس مایونز", quantity: 20, unit: "ml" },
  dough: { id: "dough", name: "خمیر پیتزا", quantity: 1, unit: "portion" },
  mozzarella: {
    id: "mozzarella",
    name: "پنیر پیتزا",
    quantity: 100,
    unit: "g",
  },
  pepper: { id: "pepper", name: "فلفل دلمه‌ای", quantity: 25, unit: "g" },
  mushroom: { id: "mushroom", name: "قارچ", quantity: 40, unit: "g" },
  olive: { id: "olive", name: "زیتون", quantity: 15, unit: "g" },
  pepperoni: { id: "pepperoni", name: "پپرونی", quantity: 60, unit: "g" },
  potato: { id: "potato", name: "سیب‌زمینی", quantity: 200, unit: "g" },
  salt: { id: "salt", name: "نمک", quantity: 3, unit: "g" },
  nugget: { id: "nugget", name: "ناگت مرغ", quantity: 6, unit: "piece" },
  breading: { id: "breading", name: "آرد سوخاری", quantity: 40, unit: "g" },
  nutella: { id: "nutella", name: "نوتلا", quantity: 35, unit: "g" },
  milk: { id: "milk", name: "شیر", quantity: 200, unit: "ml" },
  cream: { id: "cream", name: "خامه", quantity: 20, unit: "g" },
  mint: { id: "mint", name: "نعنا", quantity: 5, unit: "g" },
  lemon: { id: "lemon", name: "آبلیمو", quantity: 30, unit: "ml" },
  sugar: { id: "sugar", name: "شکر", quantity: 15, unit: "g" },
  ice: { id: "ice", name: "یخ", quantity: 100, unit: "g" },
  soda: { id: "soda", name: "سودا", quantity: 150, unit: "ml" },
  espresso: { id: "espresso", name: "اسپرسو", quantity: 1, unit: "portion" },
  water: { id: "water", name: "آب", quantity: 150, unit: "ml" },
  foam: { id: "foam", name: "فوم شیر", quantity: 40, unit: "ml" },
  cake: { id: "cake", name: "کیک", quantity: 1, unit: "portion" },
  syrup: { id: "syrup", name: "سس شکلات", quantity: 20, unit: "ml" },
  walnut: { id: "walnut", name: "گردو", quantity: 15, unit: "g" },
  bread: { id: "bread", name: "نان ساندویچ", quantity: 1, unit: "piece" },
  ham: { id: "ham", name: "ژامبون", quantity: 50, unit: "g" },
  tuna: { id: "tuna", name: "ماهی تن", quantity: 100, unit: "g" },
  corn: { id: "corn", name: "ذرت", quantity: 25, unit: "g" },
  crouton: { id: "crouton", name: "نان کروتون", quantity: 20, unit: "g" },
  parmesan: { id: "parmesan", name: "پنیر پارمزان", quantity: 15, unit: "g" },
  feta: { id: "feta", name: "پنیر فتا", quantity: 40, unit: "g" },
  cucumber: { id: "cucumber", name: "خیار", quantity: 40, unit: "g" },
  pasta: { id: "pasta", name: "پاستا", quantity: 150, unit: "g" },
  alfredo: { id: "alfredo", name: "سس آلفردو", quantity: 100, unit: "ml" },
  bolognese: { id: "bolognese", name: "سس گوشت", quantity: 120, unit: "g" },
  pesto: { id: "pesto", name: "سس پستو", quantity: 50, unit: "g" },
  kebab: { id: "kebab", name: "گوشت کباب", quantity: 180, unit: "g" },
  rice: { id: "rice", name: "برنج", quantity: 250, unit: "g" },
  butter: { id: "butter", name: "کره", quantity: 15, unit: "g" },
  "grilled-tomato": {
    id: "grilled-tomato",
    name: "گوجه کبابی",
    quantity: 1,
    unit: "piece",
  },
  sumac: { id: "sumac", name: "سماق", quantity: 2, unit: "g" },
  herbs: { id: "herbs", name: "سبزی خورشتی", quantity: 80, unit: "g" },
  beans: { id: "beans", name: "لوبیا", quantity: 50, unit: "g" },
  "dried-lime": {
    id: "dried-lime",
    name: "لیمو عمانی",
    quantity: 1,
    unit: "piece",
  },
  "split-pea": { id: "split-pea", name: "لپه", quantity: 60, unit: "g" },
  fries: { id: "fries", name: "خلال سیب‌زمینی", quantity: 50, unit: "g" },
  meat: { id: "meat", name: "گوشت خورشتی", quantity: 100, unit: "g" },
  fish: { id: "fish", name: "ماهی قزل‌آلا", quantity: 250, unit: "g" },
  salmon: { id: "salmon", name: "سالمون", quantity: 200, unit: "g" },
  shrimp: { id: "shrimp", name: "میگو", quantity: 180, unit: "g" },
  garlic: { id: "garlic", name: "سیر", quantity: 5, unit: "g" },
  egg: { id: "egg", name: "تخم‌مرغ", quantity: 2, unit: "piece" },
  lentil: { id: "lentil", name: "عدس", quantity: 100, unit: "g" },
  orange: { id: "orange", name: "آب پرتقال", quantity: 250, unit: "ml" },
  apple: { id: "apple", name: "آب سیب", quantity: 250, unit: "ml" },
  pomegranate: {
    id: "pomegranate",
    name: "آب انار",
    quantity: 250,
    unit: "ml",
  },
  "vanilla-ice-cream": {
    id: "vanilla-ice-cream",
    name: "بستنی وانیلی",
    quantity: 80,
    unit: "g",
  },
  "chocolate-ice-cream": {
    id: "chocolate-ice-cream",
    name: "بستنی شکلاتی",
    quantity: 80,
    unit: "g",
  },
  "lowfat-milk": {
    id: "lowfat-milk",
    name: "شیر کم‌چرب",
    quantity: 200,
    unit: "ml",
  },
  "almond-milk": {
    id: "almond-milk",
    name: "شیر بادام",
    quantity: 200,
    unit: "ml",
  },
} satisfies Record<string, RecipeIngredient>;

type Id = keyof typeof pantry;

const recipe = (fixed: Id[], removable: Id[]): RecipeIngredient[] => [
  ...fixed.map((id) => pantry[id]),
  ...removable.map((id) => ({ ...pantry[id], removable: true })),
];

/** The first option is the default. */
const choice = (
  id: string,
  name: string,
  ...options: [string, string, Id, number][]
) => ({
  id,
  name,
  required: true,
  defaultOptionId: options[0][0],
  options: options.map(([optionId, label, ingredient, priceDelta]) => ({
    id: optionId,
    name: label,
    priceDelta,
    ingredients: [pantry[ingredient]],
  })),
});

const breadType = choice(
  "bread-type",
  "نوع نان",
  ["regular", "نان معمولی", "bun", 0],
  ["brioche", "نان بریوش", "bun", 20000],
);
const crust = choice(
  "crust",
  "نوع خمیر",
  ["thin", "خمیر نازک", "dough", 0],
  ["thick", "خمیر ضخیم", "dough", 25000],
);
const side = choice(
  "side",
  "همراه غذا",
  ["rice", "برنج", "rice", 0],
  ["bread", "نان", "bread", -40000],
);
const iceCream = choice(
  "ice-cream-type",
  "نوع بستنی",
  ["vanilla", "بستنی وانیلی", "vanilla-ice-cream", 0],
  ["chocolate", "بستنی شکلاتی", "chocolate-ice-cream", 0],
);
const milkType = choice(
  "milk-type",
  "نوع شیر",
  ["whole", "شیر پرچرب", "milk", 0],
  ["lowfat", "شیر کم‌چرب", "lowfat-milk", 0],
  ["almond", "شیر بادام", "almond-milk", 25000],
);
const protein = choice(
  "protein",
  "پروتئین",
  ["chicken", "مرغ", "chicken", 0],
  ["shrimp", "میگو", "shrimp", 90000],
);
const eggStyle = choice(
  "egg-style",
  "طرز پخت",
  ["soft", "عسلی", "egg", 0],
  ["hard", "سفت", "egg", 0],
);

export const categories: Category[] = [
  {
    id: 1,
    name: "برگر",
    foods: [
      {
        id: 101,
        name: "چیزبرگر",
        price: 185000,
        capacity: 25,
        recipe: {
          ingredients: recipe(
            ["bun", "patty"],
            ["cheddar", "lettuce", "tomato", "pickle", "onion", "sauce"],
          ),
          modifierGroups: [breadType],
        },
      },
      {
        id: 102,
        name: "دابل برگر",
        price: 245000,
        capacity: 7,
        recipe: {
          ingredients: recipe(
            ["bun", "patty"],
            ["cheddar", "lettuce", "tomato", "pickle", "onion", "sauce"],
          ),
          modifierGroups: [breadType],
        },
      },
      {
        id: 103,
        name: "چیکن برگر",
        price: 195000,
        capacity: 0,
        recipe: {
          ingredients: recipe(
            ["bun", "chicken"],
            ["lettuce", "tomato", "pickle", "mayo"],
          ),
          modifierGroups: [breadType],
        },
      },
    ],
  },
  {
    id: 2,
    name: "پیتزا",
    foods: [
      {
        id: 201,
        name: "پیتزا مخصوص",
        price: 320000,
        capacity: 18,
        recipe: {
          ingredients: recipe(
            ["dough", "mozzarella"],
            ["pepper", "mushroom", "olive", "onion"],
          ),
          modifierGroups: [crust],
        },
      },
      {
        id: 202,
        name: "پیتزا پپرونی",
        price: 290000,
        capacity: 4,
        recipe: {
          ingredients: recipe(
            ["dough", "mozzarella", "pepperoni"],
            ["olive", "onion", "pepper"],
          ),
          modifierGroups: [crust],
        },
      },
      {
        id: 203,
        name: "پیتزا مرغ",
        price: 275000,
        capacity: 12,
        recipe: {
          ingredients: recipe(
            ["dough", "mozzarella", "chicken"],
            ["pepper", "mushroom", "corn", "onion"],
          ),
          modifierGroups: [crust],
        },
      },
    ],
  },
  {
    id: 3,
    name: "پیش غذا",
    foods: [
      {
        id: 301,
        name: "سیب زمینی",
        price: 95000,
        capacity: 30,
        recipe: {
          ingredients: recipe(["potato"], ["salt"]),
        },
      },
      {
        id: 302,
        name: "ناگت",
        price: 120000,
        capacity: 8,
        recipe: {
          ingredients: recipe(["nugget"], ["salt"]),
        },
      },
      {
        id: 303,
        name: "قارچ سوخاری",
        price: 135000,
        capacity: 0,
        recipe: {
          ingredients: recipe(["mushroom", "breading"], ["salt"]),
        },
      },
    ],
  },
  {
    id: 4,
    name: "نوشیدنی سرد",
    foods: [
      {
        id: 404,
        name: "شیک نوتلا",
        price: 185000,
        capacity: 10,
        recipe: {
          ingredients: recipe(["nutella", "milk"], ["cream"]),
          modifierGroups: [iceCream],
        },
      },
      {
        id: 401,
        name: "موهیتو",
        price: 85000,
        capacity: 22,
        recipe: {
          ingredients: recipe(["soda"], ["mint", "sugar", "ice", "lemon"]),
        },
      },
      {
        id: 402,
        name: "لیموناد",
        price: 75000,
        capacity: 5,
        recipe: {
          ingredients: recipe(["water", "lemon"], ["sugar", "ice", "mint"]),
        },
      },
      {
        id: 403,
        name: "آیس لاته",
        price: 110000,
        capacity: 14,
        recipe: {
          ingredients: recipe(["espresso"], ["ice"]),
          modifierGroups: [milkType],
        },
      },
    ],
  },
  {
    id: 5,
    name: "نوشیدنی گرم",
    foods: [
      {
        id: 501,
        name: "آمریکانو",
        price: 90000,
        capacity: 35,
      },
      {
        id: 502,
        name: "کاپوچینو",
        price: 105000,
        capacity: 9,
        recipe: {
          ingredients: recipe(["espresso"], ["foam"]),
          modifierGroups: [milkType],
        },
      },
      {
        id: 503,
        name: "اسپرسو",
        price: 70000,
        capacity: 0,
      },
    ],
  },
  {
    id: 6,
    name: "دسر",
    foods: [
      {
        id: 601,
        name: "چیزکیک",
        price: 140000,
        capacity: 6,
        recipe: {
          ingredients: recipe(["cake"], ["syrup"]),
        },
      },
      {
        id: 602,
        name: "براونی",
        price: 125000,
        capacity: 20,
        recipe: {
          ingredients: recipe(["cake"], ["syrup", "walnut"]),
          modifierGroups: [iceCream],
        },
      },
      {
        id: 603,
        name: "بستنی",
        price: 80000,
        capacity: 0,
        recipe: {
          ingredients: recipe([], ["syrup", "walnut"]),
          modifierGroups: [iceCream],
        },
      },
    ],
  },
  {
    id: 7,
    name: "ساندویچ",
    foods: [
      {
        id: 701,
        name: "ساندویچ مرغ",
        price: 165000,
        capacity: 16,
        recipe: {
          ingredients: recipe(
            ["bread", "chicken"],
            ["lettuce", "tomato", "pickle", "mayo"],
          ),
        },
      },
      {
        id: 702,
        name: "ساندویچ کلاب",
        price: 185000,
        capacity: 3,
        recipe: {
          ingredients: recipe(
            ["bread", "chicken", "ham"],
            ["cheddar", "lettuce", "tomato", "mayo"],
          ),
        },
      },
      {
        id: 703,
        name: "ساندویچ تن ماهی",
        price: 155000,
        capacity: 11,
        recipe: {
          ingredients: recipe(
            ["bread", "tuna"],
            ["lettuce", "tomato", "pickle", "corn", "mayo"],
          ),
        },
      },
    ],
  },
  {
    id: 8,
    name: "سالاد",
    foods: [
      {
        id: 801,
        name: "سالاد سزار",
        price: 175000,
        capacity: 13,
        recipe: {
          ingredients: recipe(["lettuce"], ["crouton", "parmesan", "sauce"]),
          modifierGroups: [protein],
        },
      },
      {
        id: 802,
        name: "سالاد یونانی",
        price: 160000,
        capacity: 0,
        recipe: {
          ingredients: recipe(
            ["lettuce"],
            ["feta", "olive", "cucumber", "tomato", "onion"],
          ),
        },
      },
      {
        id: 803,
        name: "سالاد فصل",
        price: 130000,
        capacity: 8,
        recipe: {
          ingredients: recipe(
            ["lettuce"],
            ["cucumber", "tomato", "corn", "sauce"],
          ),
        },
      },
    ],
  },
  {
    id: 9,
    name: "پاستا",
    foods: [
      {
        id: 901,
        name: "آلفردو",
        price: 210000,
        capacity: 19,
        recipe: {
          ingredients: recipe(["pasta", "alfredo"], ["mushroom", "parmesan"]),
          modifierGroups: [protein],
        },
      },
      {
        id: 902,
        name: "بولونز",
        price: 225000,
        capacity: 5,
        recipe: {
          ingredients: recipe(["pasta", "bolognese"], ["parmesan"]),
        },
      },
      {
        id: 903,
        name: "پستو",
        price: 195000,
        capacity: 27,
        recipe: {
          ingredients: recipe(["pasta", "pesto"], ["parmesan", "walnut"]),
        },
      },
    ],
  },
  {
    id: 10,
    name: "غذای ایرانی",
    foods: [
      {
        id: 1001,
        name: "چلوکباب",
        price: 350000,
        capacity: 12,
        recipe: {
          ingredients: recipe(
            ["kebab", "rice"],
            ["butter", "grilled-tomato", "sumac"],
          ),
        },
      },
      {
        id: 1002,
        name: "قورمه سبزی",
        price: 280000,
        capacity: 0,
        recipe: {
          ingredients: recipe(["meat", "herbs"], ["beans", "dried-lime"]),
          modifierGroups: [side],
        },
      },
      {
        id: 1003,
        name: "قیمه",
        price: 260000,
        capacity: 7,
        recipe: {
          ingredients: recipe(["meat", "split-pea"], ["fries", "dried-lime"]),
          modifierGroups: [side],
        },
      },
    ],
  },
  {
    id: 11,
    name: "غذای دریایی",
    foods: [
      {
        id: 1101,
        name: "ماهی قزل‌آلا",
        price: 380000,
        capacity: 9,
        recipe: {
          ingredients: recipe(["fish"], ["lemon", "garlic", "butter"]),
        },
      },
      {
        id: 1102,
        name: "میگو سوخاری",
        price: 420000,
        capacity: 15,
        recipe: {
          ingredients: recipe(["shrimp", "breading"], ["sauce", "lemon"]),
        },
      },
      {
        id: 1103,
        name: "سالمون",
        price: 480000,
        capacity: 0,
        recipe: {
          ingredients: recipe(["salmon"], ["lemon", "garlic", "butter"]),
        },
      },
    ],
  },
  {
    id: 12,
    name: "صبحانه",
    foods: [
      {
        id: 1201,
        name: "املت",
        price: 110000,
        capacity: 24,
        recipe: {
          ingredients: recipe(["egg"], ["tomato", "onion", "butter"]),
        },
      },
      {
        id: 1202,
        name: "نیمرو",
        price: 90000,
        capacity: 6,
        recipe: {
          ingredients: recipe(["egg"], ["butter", "salt"]),
          modifierGroups: [eggStyle],
        },
      },
      {
        id: 1203,
        name: "عدسی",
        price: 85000,
        capacity: 18,
        recipe: {
          ingredients: recipe(["lentil"], ["onion", "butter", "lemon"]),
        },
      },
    ],
  },
  {
    id: 13,
    name: "کودکانه",
    foods: [
      {
        id: 1301,
        name: "مینی برگر",
        price: 130000,
        capacity: 10,
        recipe: {
          ingredients: recipe(
            ["bun", "patty"],
            ["cheddar", "lettuce", "tomato", "pickle", "sauce"],
          ),
        },
      },
      {
        id: 1302,
        name: "ناگت",
        price: 100000,
        capacity: 0,
        recipe: {
          ingredients: recipe(["nugget"], ["salt", "sauce"]),
        },
      },
      {
        id: 1303,
        name: "پیتزا کوچک",
        price: 150000,
        capacity: 21,
        recipe: {
          ingredients: recipe(
            ["dough", "mozzarella"],
            ["pepper", "mushroom", "olive", "onion"],
          ),
        },
      },
    ],
  },
  {
    id: 14,
    name: "آبمیوه",
    foods: [
      {
        id: 1401,
        name: "آب پرتقال",
        price: 80000,
        capacity: 32,
        recipe: {
          ingredients: recipe(["orange"], ["ice", "sugar"]),
        },
      },
      {
        id: 1402,
        name: "آب سیب",
        price: 75000,
        capacity: 4,
        recipe: {
          ingredients: recipe(["apple"], ["ice"]),
        },
      },
      {
        id: 1403,
        name: "آب انار",
        price: 95000,
        capacity: 0,
        recipe: {
          ingredients: recipe(["pomegranate"], ["ice", "salt"]),
        },
      },
    ],
  },
  {
    id: 15,
    name: "سیخ و کباب",
    foods: [
      {
        id: 1501,
        name: "کباب کوبیده",
        price: 320000,
        capacity: 17,
        recipe: {
          ingredients: recipe(["kebab"], ["grilled-tomato", "butter", "sumac"]),
          modifierGroups: [side],
        },
      },
      {
        id: 1502,
        name: "جوجه کباب",
        price: 290000,
        capacity: 8,
        recipe: {
          ingredients: recipe(
            ["chicken"],
            ["grilled-tomato", "butter", "lemon"],
          ),
          modifierGroups: [side],
        },
      },
      {
        id: 1503,
        name: "کباب برگ",
        price: 450000,
        capacity: 0,
        recipe: {
          ingredients: recipe(["kebab"], ["grilled-tomato", "butter", "sumac"]),
          modifierGroups: [side],
        },
      },
    ],
  },
];
