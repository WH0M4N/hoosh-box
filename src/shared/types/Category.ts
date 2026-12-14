export interface Food {
  id: number;
  name: string;
  price: number;
  capacity: number;
}

export interface Category {
  id: number;
  name: string;
  foods: Food[];
}
