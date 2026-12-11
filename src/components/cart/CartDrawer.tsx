"use client";

import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { getAddOnPriceLabel } from "@/lib/addOnLabels";
import type { CartSummary } from "@/lib/pricing";
import { formatCurrency } from "@/lib/formatCurrency";
import { useAccessibleDialog } from "@/hooks/useAccessibleDialog";
import { usePresence } from "@/hooks/usePresence";

interface CartDrawerProps {
  open: boolean;
  summary: CartSummary;
  checkoutUrl: string;
  onClose: () => void;
  onContinue: () => void;
  onChangeQuantity: (key: string, change: -1 | 1) => void;
  onRemove: (key: string) => void;
}

export function CartDrawer({ open, summary, checkoutUrl, onClose, onContinue, onChangeQuantity, onRemove }: CartDrawerProps) {
  const dialogRef = useAccessibleDialog<HTMLElement>(open, onClose);
  const presence = usePresence(open ? true : null, 320);
  if (!presence.item) return null;

  const hasItems = summary.lines.length > 0;

  return (
    <div className={`cart-backdrop${presence.leaving ? " is-leaving" : ""}`} onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}>
      <aside
        ref={dialogRef}
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        tabIndex={-1}
      >
        <div className="cart-header">
          <div>
            <h2 id="cart-title">Seu pedido</h2>
            <p>{hasItems ? `${summary.lines.reduce((sum, line) => sum + line.line.quantity, 0)} item(ns) no carrinho` : "Seu carrinho está vazio"}</p>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Fechar carrinho"><X size={18} /></button>
        </div>

        <div className="cart-content">
          {!hasItems ? (
            <div className="cart-empty">
              <div className="cart-empty-icon"><ShoppingBag size={27} strokeWidth={1.6} /></div>
              <h3>Vamos escolher?</h3>
              <p>Adicione seus produtos favoritos e eles aparecem aqui, prontos para enviar pelo WhatsApp.</p>
            </div>
          ) : (
            <>
              {summary.lines.map(({ line, product, unitPriceCents, subtotalCents, hasUnpricedAddOn }) => (
                <article className="cart-line" key={line.key}>
                  <div className="cart-line-main">
                    <h3>{product.name}</h3>
                    {line.selectedAddOns.length > 0 && (
                      <ul className="cart-line-options" aria-label={`Personalizações de ${product.name}`}>
                        {line.selectedAddOns.map((option) => (
                          <li key={`${option.groupId}-${option.optionId}`}>
                            <span>{option.groupLabel}: {option.name}</span>
                            <span>{getAddOnPriceLabel(option.included, option.priceCents)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {line.note && (
                      <p className="cart-line-note"><strong>Observação:</strong> {line.note}</p>
                    )}
                    <div className="quantity-control" aria-label={`Quantidade de ${product.name}`}>
                      <button type="button" onClick={() => onChangeQuantity(line.key, -1)} aria-label="Diminuir quantidade"><Minus size={13} /></button>
                      <span aria-live="polite">{line.quantity}</span>
                      <button type="button" onClick={() => onChangeQuantity(line.key, 1)} aria-label="Aumentar quantidade"><Plus size={13} /></button>
                    </div>
                    <div>
                      <button className="cart-line-remove" type="button" onClick={() => onRemove(line.key)}>
                        <Trash2 size={12} /> Remover
                      </button>
                    </div>
                  </div>
                  <div className="cart-line-total">
                    {formatCurrency(subtotalCents)}
                    <div className="cart-line-subtitle">{formatCurrency(unitPriceCents)} un.</div>
                    {hasUnpricedAddOn && <div className="cart-line-subtitle">adicional a confirmar</div>}
                  </div>
                </article>
              ))}
              {(summary.hasUnpricedAddOns || summary.hasUnconfiguredDelivery) && (
                <p className="cart-warning">
                  Valores de complementos não cadastrados e/ou taxa de entrega não informada não estão incluídos no total calculado; confirme com o atendimento.
                </p>
              )}
            </>
          )}
        </div>

        {hasItems && (
          <div className="cart-summary">
            <div className="summary-row"><span>Subtotal dos produtos</span><strong>{formatCurrency(summary.itemsSubtotalCents)}</strong></div>
            <div className="summary-row"><span>Taxa de entrega</span><strong>{summary.deliveryFeeCents === null ? "A confirmar" : formatCurrency(summary.deliveryFeeCents)}</strong></div>
            {summary.discountCents !== null && summary.discountCents > 0 && (
              <div className="summary-row"><span>Desconto configurado</span><strong>−{formatCurrency(summary.discountCents)}</strong></div>
            )}
            <div className="summary-row total"><span>Total calculado</span><strong>{formatCurrency(summary.totalCents)}</strong></div>
            <p className="summary-note">{summary.hasUnconfiguredDelivery ? "O total considera os produtos e adicionais com preço cadastrado, sem taxa de entrega ainda não definida." : "O pedido será confirmado pelo atendimento humano após o envio."}</p>
            <p className="checkout-note">O WhatsApp abrirá uma mensagem preenchida com itens, quantidades, personalizações e observações. Revise e toque em enviar para concluir.</p>
            <a className="checkout-button" href={checkoutUrl}>
              Enviar pedido pelo WhatsApp <ArrowRight size={16} />
            </a>
          </div>
        )}
        <button className="continue-button" type="button" onClick={onContinue}>Continuar escolhendo</button>
      </aside>
    </div>
  );
}
