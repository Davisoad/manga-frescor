import type { CartSummary } from "@/lib/pricing";
import { getAddOnPriceLabel } from "@/lib/addOnLabels";
import { formatCurrency } from "@/lib/formatCurrency";
import { SETTINGS } from "@/data/settings";

export function buildWhatsAppMessage(summary: CartSummary): string {
  const lines = [
    "Olá! Gostaria de fazer um pedido na Manga & Frescor!",
    "",
    "MEU PEDIDO:",
    ...summary.lines.flatMap(({ line, product, unitPriceCents, subtotalCents }) => {
      const selected = line.selectedAddOns.map((option) =>
        `${option.groupLabel}: ${option.name} (${getAddOnPriceLabel(option.included, option.priceCents)})`,
      );
      return [
        `• ${product.name}`,
        `  Quantidade: ${line.quantity}`,
        `  Valor unitário: ${formatCurrency(unitPriceCents)}`,
        ...selected.map((selection) => `  ${selection}`),
        ...(line.note ? [`  Observação: ${line.note}`] : []),
        `  Subtotal por produto: ${formatCurrency(subtotalCents)}`,
      ];
    }),
    "",
    `Subtotal dos produtos: ${formatCurrency(summary.itemsSubtotalCents)}`,
    `Taxa de entrega: ${summary.deliveryFeeCents === null ? "a confirmar com o atendimento" : formatCurrency(summary.deliveryFeeCents)}`,
    ...(summary.discountCents !== null && summary.discountCents > 0
      ? [`Desconto configurado: −${formatCurrency(summary.discountCents)}`]
      : []),
    `Total calculado: ${formatCurrency(summary.totalCents)}${summary.hasUnconfiguredDelivery ? " (sem taxa de entrega não cadastrada)" : ""}`,
    ...(summary.hasUnpricedAddOns
      ? ["", "Há complementos sem preço cadastrado; o valor deverá ser confirmado pelo atendimento e não está incluído no total calculado."]
      : []),
    "",
    "O pedido será confirmado após atendimento humano.",
  ];

  return lines.join("\n");
}

export function buildWhatsAppUrl(message: string): string {
  return `${SETTINGS.whatsappUrl}?text=${encodeURIComponent(message)}`;
}
