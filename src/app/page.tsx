import { connection } from "next/server";
import { Storefront } from "@/components/Storefront";
import { CATEGORIES } from "@/data/categories";
import { PRODUCTS } from "@/data/products";

// A CSP usa nonce por requisição, então a página precisa ser renderizada a cada acesso.
export default async function HomePage() {
  await connection();
  return <Storefront categories={CATEGORIES} products={PRODUCTS} />;
}
