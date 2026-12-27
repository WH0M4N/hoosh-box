import type { Food, OrderItemCustomization } from "../shared/types/Category";
import type { OrderItem } from "../types/orders";
import {
  createDefaultCustomization,
  customizationKey,
} from "./foodCustomization";

export interface CustomizationPortion {
  quantity: number;
  unitPrice: number;
  customization: OrderItemCustomization;
}

const isSameLine = (a: OrderItem, b: OrderItem) =>
  a.foodId === b.foodId &&
  a.description.trim() === b.description.trim() &&
  customizationKey(a.customization) === customizationKey(b.customization);

export const addFood = (items: OrderItem[], food: Food): OrderItem[] => {
  const line: OrderItem = {
    id: crypto.randomUUID(),
    foodId: food.id,
    name: food.name,
    unitPrice: food.price,
    quantity: 1,
    description: "",
    customization: createDefaultCustomization(food),
  };
  const existing = items.find((item) => isSameLine(item, line));

  return existing
    ? items.map((item) =>
        item === existing ? { ...item, quantity: item.quantity + 1 } : item,
      )
    : [...items, line];
};

/** Replaces one row with one row per variant, merging identical rows. */
export const applyPortions = (
  items: OrderItem[],
  itemId: string,
  portions: CustomizationPortion[],
): OrderItem[] => {
  const index = items.findIndex((item) => item.id === itemId);
  const target = items[index];
  const sum = portions.reduce((total, p) => total + p.quantity, 0);
  if (!target || sum !== target.quantity) return items;

  const others = items.filter((item) => item.id !== itemId);
  const created: OrderItem[] = [];

  for (const portion of portions) {
    if (portion.quantity < 1) continue;
    const line = { ...target, ...portion };

    const newIndex = created.findIndex((item) => isSameLine(item, line));
    const oldIndex = others.findIndex((item) => isSameLine(item, line));
    const list = newIndex >= 0 ? created : others;
    const found = newIndex >= 0 ? newIndex : oldIndex;

    if (found >= 0) {
      list[found] = {
        ...list[found],
        quantity: list[found].quantity + line.quantity,
      };
    } else {
      created.push({
        ...line,
        id: created.length ? crypto.randomUUID() : target.id,
      });
    }
  }

  return [...others.slice(0, index), ...created, ...others.slice(index)];
};
