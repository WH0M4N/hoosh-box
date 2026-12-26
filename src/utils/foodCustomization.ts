import type { Food, OrderItemCustomization } from "../shared/types/Category";

export const createDefaultCustomization = (
  food: Food,
): OrderItemCustomization => {
  const modifierGroups = food.recipe?.modifierGroups ?? [];

  return {
    removedIngredientIds: [],
    selectedOptions: Object.fromEntries(
      modifierGroups
        .filter((group) => group.defaultOptionId)
        .map((group) => [group.id, group.defaultOptionId!]),
    ),
  };
};

export const isFoodCustomizable = (food: Food): boolean => {
  const recipe = food.recipe;

  if (!recipe) return false;

  const hasRemovableIngredients = recipe.ingredients.some(
    (ingredient) => ingredient.removable,
  );

  const hasModifierGroups = Boolean(
    recipe.modifierGroups?.some((group) => group.options.length > 0),
  );

  return hasRemovableIngredients || hasModifierGroups;
};

export const getCustomizationSummary = (
  food: Food,
  customization: OrderItemCustomization,
): string[] => {
  const recipe = food.recipe;

  if (!recipe) return [];

  const removedIngredients = recipe.ingredients
    .filter((ingredient) =>
      customization.removedIngredientIds.includes(ingredient.id),
    )
    .map((ingredient) => `بدون ${ingredient.name}`);

  const selectedOptions = (recipe.modifierGroups ?? []).flatMap((group) => {
    const selectedId = customization.selectedOptions[group.id];

    const option = group.options.find((item) => item.id === selectedId);

    return option ? [`${group.name}: ${option.name}`] : [];
  });

  return [...removedIngredients, ...selectedOptions];
};
