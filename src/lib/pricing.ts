import type { CartLine, Product } from "@/types/catalog";

export interface CartLineTotal {
  line: CartLine;
  product: Product;
  unitPriceCents: number;
  subtotalCents: number;
  hasUnpricedAddOn: boolean;
}

export interface CartSummary {
  lines: CartLineTotal[];
  itemsSubtotalCents: number;
  deliveryFeeCents: number | null;
  discountCents: number | null;
  totalCents: number;
  hasUnpricedAddOns: boolean;
  hasUnconfiguredDelivery: boolean;
}

export function getAddOnsTotalCents(line: CartLine): number {
  return line.selectedAddOns.reduce((sum, addOn) => {
    if (addOn.included || addOn.priceCents === null) return sum;
    return sum + addOn.priceCents;
  }, 0);
}

export function getCartSummary(
  items: CartLine[],
  products: Product[],
  deliveryFeeCents: number | null,
  discountCents: number | null,
): CartSummary {
  const productById = new Map(products.map((product) => [product.id, product]));
  const lines: CartLineTotal[] = items.flatMap((line) => {
    const product = productById.get(line.productId);
    if (!product) return [];

    const unpriced = line.selectedAddOns.some(
      (addOn) => !addOn.included && addOn.priceCents === null,
    );
    const unitPriceCents = line.basePriceCents + getAddOnsTotalCents(line);
    return [{
      line,
      product,
      unitPriceCents,
      subtotalCents: unitPriceCents * line.quantity,
      hasUnpricedAddOn: unpriced,
    }];
  });

  const itemsSubtotalCents = lines.reduce((sum, line) => sum + line.subtotalCents, 0);
  const appliedDelivery = deliveryFeeCents ?? 0;
  const appliedDiscount = discountCents ?? 0;
  const totalCents = Math.max(0, itemsSubtotalCents + appliedDelivery - appliedDiscount);

  return {
    lines,
    itemsSubtotalCents,
    deliveryFeeCents,
    discountCents,
    totalCents,
    hasUnpricedAddOns: lines.some((line) => line.hasUnpricedAddOn),
    hasUnconfiguredDelivery: deliveryFeeCents === null,
  };
}
