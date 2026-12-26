export const categories = [
  {
    id: 1,
    name: "برگر",
    foods: [
      { id: 101, name: "چیزبرگر", price: 185000, capacity: 25 },
      { id: 102, name: "دابل برگر", price: 245000, capacity: 7 },
      { id: 103, name: "چیکن برگر", price: 195000, capacity: 0 },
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
          ingredients: [
            {
              id: "pizza-dough",
              name: "خمیر پیتزا",
              quantity: 1,
              unit: "portion",
            },
            {
              id: "pizza-cheese",
              name: "پنیر پیتزا",
              quantity: 100,
              unit: "g",
            },
            {
              id: "green-pepper",
              name: "فلفل دلمه‌ای",
              quantity: 25,
              unit: "g",
              removable: true,
            },
            {
              id: "mushroom",
              name: "قارچ",
              quantity: 40,
              unit: "g",
              removable: true,
            },
          ],
        },
      },
      { id: 202, name: "پیتزا پپرونی", price: 290000, capacity: 4 },
      { id: 203, name: "پیتزا مرغ", price: 275000, capacity: 12 },
    ],
  },
  {
    id: 3,
    name: "پیش غذا",
    foods: [
      { id: 301, name: "سیب زمینی", price: 95000, capacity: 30 },
      { id: 302, name: "ناگت", price: 120000, capacity: 8 },
      { id: 303, name: "قارچ سوخاری", price: 135000, capacity: 0 },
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
          ingredients: [
            {
              id: "nutella",
              name: "نوتلا",
              quantity: 35,
              unit: "g",
            },
            {
              id: "milk",
              name: "شیر",
              quantity: 200,
              unit: "ml",
            },
          ],

          modifierGroups: [
            {
              id: "ice-cream-type",
              name: "نوع بستنی",
              required: true,
              defaultOptionId: "vanilla",

              options: [
                {
                  id: "vanilla",
                  name: "بستنی وانیلی",
                  ingredients: [
                    {
                      id: "vanilla-ice-cream",
                      name: "بستنی وانیلی",
                      quantity: 80,
                      unit: "g",
                    },
                  ],
                },
                {
                  id: "chocolate",
                  name: "بستنی شکلاتی",
                  ingredients: [
                    {
                      id: "chocolate-ice-cream",
                      name: "بستنی شکلاتی",
                      quantity: 80,
                      unit: "g",
                    },
                  ],
                },
              ],
            },
          ],
        },
      },
      { id: 401, name: "موهیتو", price: 85000, capacity: 22 },
      { id: 402, name: "لیموناد", price: 75000, capacity: 5 },
      { id: 403, name: "آیس لاته", price: 110000, capacity: 14 },
    ],
  },
  {
    id: 5,
    name: "نوشیدنی گرم",
    foods: [
      { id: 501, name: "آمریکانو", price: 90000, capacity: 35 },
      { id: 502, name: "کاپوچینو", price: 105000, capacity: 9 },
      { id: 503, name: "اسپرسو", price: 70000, capacity: 0 },
    ],
  },
  {
    id: 6,
    name: "دسر",
    foods: [
      { id: 601, name: "چیزکیک", price: 140000, capacity: 6 },
      { id: 602, name: "براونی", price: 125000, capacity: 20 },
      { id: 603, name: "بستنی", price: 80000, capacity: 0 },
    ],
  },
  {
    id: 7,
    name: "ساندویچ",
    foods: [
      { id: 701, name: "ساندویچ مرغ", price: 165000, capacity: 16 },
      { id: 702, name: "ساندویچ کلاب", price: 185000, capacity: 3 },
      { id: 703, name: "ساندویچ تن ماهی", price: 155000, capacity: 11 },
    ],
  },
  {
    id: 8,
    name: "سالاد",
    foods: [
      { id: 801, name: "سالاد سزار", price: 175000, capacity: 13 },
      { id: 802, name: "سالاد یونانی", price: 160000, capacity: 0 },
      { id: 803, name: "سالاد فصل", price: 130000, capacity: 8 },
    ],
  },
  {
    id: 9,
    name: "پاستا",
    foods: [
      { id: 901, name: "آلفردو", price: 210000, capacity: 19 },
      { id: 902, name: "بولونز", price: 225000, capacity: 5 },
      { id: 903, name: "پستو", price: 195000, capacity: 27 },
    ],
  },
  {
    id: 10,
    name: "غذای ایرانی",
    foods: [
      { id: 1001, name: "چلوکباب", price: 350000, capacity: 12 },
      { id: 1002, name: "قورمه سبزی", price: 280000, capacity: 0 },
      { id: 1003, name: "قیمه", price: 260000, capacity: 7 },
    ],
  },
  {
    id: 11,
    name: "غذای دریایی",
    foods: [
      { id: 1101, name: "ماهی قزل‌آلا", price: 380000, capacity: 9 },
      { id: 1102, name: "میگو سوخاری", price: 420000, capacity: 15 },
      { id: 1103, name: "سالمون", price: 480000, capacity: 0 },
    ],
  },
  {
    id: 12,
    name: "صبحانه",
    foods: [
      { id: 1201, name: "املت", price: 110000, capacity: 24 },
      { id: 1202, name: "نیمرو", price: 90000, capacity: 6 },
      { id: 1203, name: "عدسی", price: 85000, capacity: 18 },
    ],
  },
  {
    id: 13,
    name: "کودکانه",
    foods: [
      { id: 1301, name: "مینی برگر", price: 130000, capacity: 10 },
      { id: 1302, name: "ناگت", price: 100000, capacity: 0 },
      { id: 1303, name: "پیتزا کوچک", price: 150000, capacity: 21 },
    ],
  },
  {
    id: 14,
    name: "آبمیوه",
    foods: [
      { id: 1401, name: "آب پرتقال", price: 80000, capacity: 32 },
      { id: 1402, name: "آب سیب", price: 75000, capacity: 4 },
      { id: 1403, name: "آب انار", price: 95000, capacity: 0 },
    ],
  },
  {
    id: 15,
    name: "سیخ و کباب",
    foods: [
      { id: 1501, name: "کباب کوبیده", price: 320000, capacity: 17 },
      { id: 1502, name: "جوجه کباب", price: 290000, capacity: 8 },
      { id: 1503, name: "کباب برگ", price: 450000, capacity: 0 },
    ],
  },
];
