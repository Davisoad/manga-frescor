import { formatCurrency } from "@/lib/formatCurrency";

export function getAddOnPriceLabel(included: boolean, priceCents: number | null): string {
  if (included) return "Incluído";
  if (priceCents === null) return "Valor a confirmar";
  if (priceCents === 0) return formatCurrency(priceCents);
  return `+ ${formatCurrency(priceCents)}`;
}
