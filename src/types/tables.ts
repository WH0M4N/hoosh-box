export type TableStatus = "available" | "occupied";

export interface Table {
  id: number;
  number: number;
  capacity: number;
  status: TableStatus;
  name?: string;
}

export interface Section {
  id: string;
  name: string;
  tableCount: number;
}
