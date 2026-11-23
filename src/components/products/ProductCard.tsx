import Image from "next/image";
import { ChevronDown, ChevronUp, Plus, SlidersHorizontal } from "lucide-react";
import type { Product } from "@/types/catalog";
import { formatCurrency } from "@/lib/formatCurrency";

interface ProductCardProps {
  product: Product;
  onCustomize: (product: Product) => void;
}

const DESCRIPTION_PREVIEW_LIMIT = 78;

function createDescriptionPreview(description: string): string {
  const excerpt = description.slice(0, DESCRIPTION_PREVIEW_LIMIT);
  const lastWordBoundary = excerpt.lastIndexOf(" ");
  const preview = lastWordBoundary > 50 ? excerpt.slice(0, lastWordBoundary) : excerpt;
  return `${preview.trimEnd()}…`;
}

function ProductDescription({ product }: { product: Product }) {
  if (!product.description) return null;

  if (product.description.length <= DESCRIPTION_PREVIEW_LIMIT) {
    return <p className="product-description">{product.description}</p>;
  }

  const descriptionId = `product-description-${product.id}`;

  return (
    <details className="product-description-disclosure">
      <summary aria-controls={descriptionId}>
        <span className="product-description-preview">
          {createDescriptionPreview(product.description)}
        </span>
        <span className="description-toggle-label description-toggle-label-more">
          Ler descrição completa <ChevronDown size={14} aria-hidden="true" />
        </span>
        <span className="description-toggle-label description-toggle-label-less">
          Mostrar menos <ChevronUp size={14} aria-hidden="true" />
        </span>
      </summary>
      <p className="product-description-full" id={descriptionId}>
        {product.description}
      </p>
    </details>
  );
}

export function ProductCard({ product, onCustomize }: ProductCardProps) {
  const unavailable = product.availability === "unavailable";
  const isCoca = product.id === "coca-cola-zero-200ml";
  const hasOptions = Boolean(product.customization?.groups.length);

  return (
    <article className="product-card" data-product-id={product.id}>
      <div className="product-visual">
        <Image
          src={product.image}
          alt={product.imageAlt}
          fill
          sizes="(max-width: 600px) 47vw, (max-width: 1100px) 31vw, 24vw"
          className={isCoca ? "contain-photo" : undefined}
        />
        {unavailable && (
          <div className="product-unavailable"><span>Indisponível no momento</span></div>
        )}
      </div>
      <div className="product-content">
        <h3 className="product-title">{product.name}</h3>
        <ProductDescription product={product} />
        <div className="product-bottom">
          <div className="product-price">{formatCurrency(product.priceCents)}</div>
          <button
            className="add-button"
            type="button"
            disabled={unavailable}
            onClick={() => onCustomize(product)}
            aria-label={`${hasOptions ? "Personalizar" : "Adicionar"} ${product.name}`}
          >
            {hasOptions ? <SlidersHorizontal size={14} /> : <Plus size={15} />}
            {hasOptions ? "Personalizar" : "Adicionar"}
          </button>
        </div>
      </div>
    </article>
  );
}
