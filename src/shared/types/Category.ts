export interface Category {
  id: number;
  name: string;
  foods: Category[];
}

export type Food = Omit<Category, "foods">;
