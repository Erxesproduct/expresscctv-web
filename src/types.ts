export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number | null;
  categoryIds: number[];
  brand: string;
  image: string;
  featured: boolean;
  available: boolean;
  options: { title: string; values: string[] }[];
  sourceUrl: string;
  description: string;
}
export interface CartLine {
  id: string;
  quantity: number;
}
