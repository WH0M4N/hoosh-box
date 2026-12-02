export type TableStatus = "available" | "occupied";

export interface CafeTable {
  id: number;
  number: number;
  capacity: number;
  status: TableStatus;
}

export interface CafeSection {
  id: string;
  name: string;
  tableCount: number;
}
