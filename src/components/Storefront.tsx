"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ShoppingBag } from "lucide-react";
import type { Category, Product, SelectedAddOn } from "@/types/catalog";
import { CatalogSection } from "@/components/sections/CatalogSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ReviewsSection } from "@/components/reviews/ReviewsSection";
import { ProductDialog } from "@/components/products/ProductDialog";
import { SETTINGS } from "@/data/settings";
import { useCart } from "@/hooks/useCart";
import { usePresence } from "@/hooks/usePresence";
import { useRevealOnScroll } from "@/hooks/useRevealOnScroll";
import { getCartSummary } from "@/lib/pricing";
import { buildWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

interface StorefrontProps {
  categories: Category[];
  products: Product[];
}

export function Storefront({ categories, products }: StorefrontProps) {
  const cart = useCart(products);
  const [cartOpen, setCartOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState("");
  const dialog = usePresence(activeProduct, 260);
  const toast = usePresence(toastMessage || null, 240);
  useRevealOnScroll();

  const summary = useMemo(
    () => getCartSummary(cart.items, products, SETTINGS.deliveryFeeCents, SETTINGS.discountCents),
    [cart.items, products],
  );
  const checkoutUrl = useMemo(
    () => buildWhatsAppUrl(buildWhatsAppMessage(summary)),
    [summary],
  );
  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);
  const closeProduct = useCallback(() => setActiveProduct(null), []);

  useEffect(() => {
    if (!toastMessage) return;
    const timeout = window.setTimeout(() => setToastMessage(""), 4200);
    return () => window.clearTimeout(timeout);
  }, [toastMessage]);

  const handleAdd = useCallback((product: Product, addOns: SelectedAddOn[] = [], note = "") => {
    const result = cart.addToCart(product, addOns, note);
    if (result === "added") {
      setActiveProduct(null);
      setToastMessage("Adicionado ao pedido");
    }
  }, [cart.addToCart]);

  return (
    <div className="page-shell">
      <Header itemCount={cart.itemCount} onOpenCart={openCart} />
      <main>
        <HeroSection productCount={products.length} cartItemCount={cart.itemCount} onOpenCart={openCart} />
        <CatalogSection
          categories={categories}
          products={products}
          onCustomize={setActiveProduct}
        />
        <ReviewsSection />
      </main>
      <Footer />

      <button className="floating-cart" type="button" onClick={openCart} aria-label={`Abrir carrinho com ${cart.itemCount} itens`}>
        <ShoppingBag size={17} />
        Carrinho · <span className="count-bump" key={cart.itemCount}>{cart.itemCount}</span>
      </button>

      {dialog.item && (
        <ProductDialog
          key={dialog.item.id}
          product={dialog.item}
          leaving={dialog.leaving}
          onClose={closeProduct}
          onAdd={handleAdd}
        />
      )}
      <CartDrawer
        open={cartOpen}
        summary={summary}
        checkoutUrl={checkoutUrl}
        onClose={closeCart}
        onContinue={closeCart}
        onChangeQuantity={cart.changeQuantity}
        onRemove={cart.removeLine}
      />
      {toast.item && (
        <div className={`toast-message${toast.leaving ? " is-leaving" : ""}`} role="status" aria-live="polite">
          <span>{toast.item}</span>
          <button type="button" onClick={() => { setToastMessage(""); openCart(); }}>Ver pedido</button>
        </div>
      )}
    </div>
  );
}
