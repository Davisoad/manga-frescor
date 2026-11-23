import { Storefront } from "@/components/Storefront";
import { CATEGORIES } from "@/data/categories";
import { PRODUCTS } from "@/data/products";

export default function HomePage() {
  return <Storefront categories={CATEGORIES} products={PRODUCTS} />;
}
