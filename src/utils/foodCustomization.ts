import type { Food, OrderItemCustomization } from "../shared/types/Category";

export const createDefaultCustomization = (
  food: Food,
): OrderItemCustomization => ({
  removedIngredientIds: [],
  selectedOptions: Object.fromEntries(
    (food.recipe?.modifierGroups ?? [])
      .filter((group) => group.defaultOptionId)
      .map((group) => [group.id, group.defaultOptionId!]),
  ),
});

export const isFoodCustomizable = (food: Food): boolean =>
  Boolean(
    food.recipe?.ingredients.some((ingredient) => ingredient.removable) ||
    food.recipe?.modifierGroups?.some((group) => group.options.length > 0),
  );

/** Same choices give the same key, whatever order they were tapped in. */
export const customizationKey = (value: OrderItemCustomization): string =>
  JSON.stringify([
    [...value.removedIngredientIds].sort(),
    Object.entries(value.selectedOptions).sort(([a], [b]) =>
      a.localeCompare(b),
    ),
  ]);

export const getUnitPrice = (
  food: Food,
  customization: OrderItemCustomization,
): number =>
  (food.recipe?.modifierGroups ?? []).reduce((price, group) => {
    const option = group.options.find(
      (item) => item.id === customization.selectedOptions[group.id],
    );
    return price + (option?.priceDelta ?? 0);
  }, food.price);

/** Only what differs from the normal recipe. */
export const getCustomizationSummary = (
  food: Food,
  customization: OrderItemCustomization,
): string[] => {
  const recipe = food.recipe;
  if (!recipe) return [];

  const removed = recipe.ingredients
    .filter((item) => customization.removedIngredientIds.includes(item.id))
    .map((item) => `بدون ${item.name}`);

  const swapped = (recipe.modifierGroups ?? []).flatMap((group) => {
    const selectedId = customization.selectedOptions[group.id];
    if (selectedId === group.defaultOptionId) return [];
    const option = group.options.find((item) => item.id === selectedId);
    return option ? [option.name] : [];
  });

  return [...swapped, ...removed];
};
