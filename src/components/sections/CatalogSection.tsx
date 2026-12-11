"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import type { Category, CategoryId, Product } from "@/types/catalog";
import { ProductCard } from "@/components/products/ProductCard";

function normalizeSearch(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

interface CatalogSectionProps {
  categories: Category[];
  products: Product[];
  onCustomize: (product: Product) => void;
}

export function CatalogSection({ categories, products, onCustomize }: CatalogSectionProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryId | "all">("all");
  const [query, setQuery] = useState("");
  const scrollerRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);

  // A pílula verde desliza até a categoria escolhida.
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const indicator = indicatorRef.current;
    if (!scroller || !indicator) return;
    const place = () => {
      const active = scroller.querySelector<HTMLElement>(".category-pill.is-active");
      if (!active) return;
      indicator.style.width = `${active.offsetWidth}px`;
      indicator.style.height = `${active.offsetHeight}px`;
      indicator.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
    };
    place();
    const frame = window.requestAnimationFrame(() => { scroller.dataset.indicator = "ready"; });
    const resize = new ResizeObserver(place);
    scroller.querySelectorAll(".category-pill").forEach((pill) => resize.observe(pill));
    return () => {
      window.cancelAnimationFrame(frame);
      resize.disconnect();
    };
  }, [activeCategory]);

  const normalizedQuery = normalizeSearch(query.trim());
  const filteredProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = activeCategory === "all" || product.categoryId === activeCategory;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    const searchable = [
      product.name,
      product.description,
    ].join(" ");
    return normalizeSearch(searchable).includes(normalizedQuery);
  }), [activeCategory, normalizedQuery, products]);

  const visibleCategories = activeCategory === "all"
    ? categories
    : categories.filter((category) => category.id === activeCategory);

  const selectCategory = (categoryId: CategoryId | "all") => {
    setActiveCategory(categoryId);
    window.requestAnimationFrame(() => {
      const target = document.getElementById(categoryId === "all" ? "cardapio" : `category-${categoryId}`);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <section className="catalog-section" id="cardapio" aria-labelledby="catalog-title">
      <div className="container">
        <div className="catalog-heading">
          <div>
            <span className="eyebrow">Escolha o que combina com você</span>
            <h2 className="display-type catalog-title" id="catalog-title">Cardápio</h2>
            <p className="catalog-subtitle">Encontre seus favoritos por categoria e adicione ao pedido.</p>
          </div>
        </div>

        <div className="catalog-tools">
          <div className="category-scroller" id="categorias" role="group" aria-label="Filtrar por categoria" ref={scrollerRef}>
            <span className="category-indicator" ref={indicatorRef} aria-hidden="true" />
            <button
              type="button"
              className={`category-pill${activeCategory === "all" ? " is-active" : ""}`}
              onClick={() => selectCategory("all")}
              aria-pressed={activeCategory === "all"}
            >
              Todas <span className="category-pill-count">{products.length}</span>
            </button>
            {categories.map((category) => {
              const count = products.filter((product) => product.categoryId === category.id).length;
              const active = activeCategory === category.id;
              return (
                <button
                  type="button"
                  className={`category-pill${active ? " is-active" : ""}`}
                  key={category.id}
                  onClick={() => selectCategory(category.id)}
                  aria-pressed={active}
                >
                  {category.shortLabel} <span className="category-pill-count">{count}</span>
                </button>
              );
            })}
          </div>
          <label className="search-field">
            <Search size={17} aria-hidden="true" />
            <span className="sr-only">Buscar produto no cardápio</span>
            <input
              className="search-input"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar no cardápio"
            />
          </label>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="no-results" role="status">
            <strong>Nenhum produto encontrado</strong>
            Ajuste a busca ou escolha outra categoria.
          </div>
        ) : (
          visibleCategories.map((category) => {
            const categoryProducts = filteredProducts.filter((product) => product.categoryId === category.id);
            if (categoryProducts.length === 0) return null;
            return (
              <section className="category-group" id={`category-${category.id}`} key={category.id} aria-labelledby={`heading-${category.id}`}>
                <div className="category-heading" data-reveal>
                  <span className="category-index">{String(categories.findIndex((item) => item.id === category.id) + 1).padStart(2, "0")}</span>
                  <h3 className="category-title" id={`heading-${category.id}`}>{category.label}</h3>
                  <span className="category-rule" aria-hidden="true" />
                </div>
                <div className="product-grid">
                  {categoryProducts.map((product) => (
                    <ProductCard key={product.id} product={product} onCustomize={onCustomize} />
                  ))}
                </div>
              </section>
            );
          })
        )}
      </div>
    </section>
  );
}
