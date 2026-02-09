export interface CategoryType {
  id: number;
  name: string;
}

export interface CategoryResType {
  count: number;
  contents: CategoryType[];
}
