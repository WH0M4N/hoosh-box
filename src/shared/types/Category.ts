export interface Food {
  id: number;
  name: string;
  price: number;
  capacity: number;
  recipe?: FoodRecipe;
}

export interface Category {
  id: number;
  name: string;
  foods: Food[];
}

export type RecipeUnit = "g" | "ml" | "piece" | "portion";

export interface RecipeIngredient {
  id: string;
  name: string;
  quantity: number;
  unit: RecipeUnit;
  removable?: boolean;
}

export interface FoodModifierOption {
  id: string;
  name: string;
  ingredients: RecipeIngredient[];
  priceDelta?: number;
}

export interface FoodModifierGroup {
  id: string;
  name: string;
  required: boolean;
  defaultOptionId?: string;
  options: FoodModifierOption[];
}

export interface FoodRecipe {
  ingredients: RecipeIngredient[];
  modifierGroups?: FoodModifierGroup[];
}

export interface Category {
  id: number;
  name: string;
  foods: Food[];
}

export interface OrderItemCustomization {
  removedIngredientIds: string[];
  selectedOptions: Record<string, string>;
}
