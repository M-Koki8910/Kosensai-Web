export type ShopCategory = "food" | "experience";

export type Shop = {
  id: string;
  category: ShopCategory;
  name: string;
  product?: string;
  description?: string;
  location?: string;
  map?: string;
  image?: string;
};