"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import type { CustomizationGroup, Product, SelectedAddOn } from "@/types/catalog";
import { getAddOnPriceLabel } from "@/lib/addOnLabels";
import { formatCurrency } from "@/lib/formatCurrency";
import { useAccessibleDialog } from "@/hooks/useAccessibleDialog";

interface ProductDialogProps {
  product: Product;
  onClose: () => void;
  onAdd: (product: Product, addOns: SelectedAddOn[], note: string) => void;
  /** Fechando: toca a animação de saída antes de desmontar. */
  leaving?: boolean;
}

type ChoiceState = Record<string, string[]>;
const MAX_NOTE_LENGTH = 300;

function getGroupMinimum(group: CustomizationGroup): number {
  if (group.minSelections !== undefined) return group.minSelections;
  return group.required ? 1 : 0;
}

function getGroupMaximum(group: CustomizationGroup): number {
  if (group.maxSelections !== undefined) return group.maxSelections;
  return group.mode === "single" ? 1 : Number.POSITIVE_INFINITY;
}

function getSelectionHint(group: CustomizationGroup): string {
  const minimum = getGroupMinimum(group);
  const maximum = getGroupMaximum(group);
  if (minimum > 0 && maximum === minimum) {
    return `Escolha ${minimum} ${minimum === 1 ? "opção" : "opções"}`;
  }
  if (minimum > 0 && Number.isFinite(maximum)) {
    return `Escolha de ${minimum} a ${maximum} opções`;
  }
  if (Number.isFinite(maximum)) {
    return `Escolha até ${maximum} ${maximum === 1 ? "opção" : "opções"}`;
  }
  return "Escolha quantas opções desejar";
}

export function ProductDialog({ product, onClose, onAdd, leaving = false }: ProductDialogProps) {
  const groups = product.customization?.groups ?? [];
  const [choices, setChoices] = useState<ChoiceState>({});
  const [note, setNote] = useState("");
  const dialogRef = useAccessibleDialog<HTMLDivElement>(!leaving, onClose);

  const missingRequired = groups.some((group) =>
    (choices[group.id]?.length ?? 0) < getGroupMinimum(group),
  );

  const selectedAddOns = useMemo(() => groups.flatMap((group) => {
    const selectedIds = choices[group.id] ?? [];
    return group.options
      .filter((option) => selectedIds.includes(option.id))
      .map((option) => ({
        groupId: group.id,
        groupLabel: group.label,
        optionId: option.id,
        name: option.name,
        priceCents: option.priceCents,
        included: option.included === true,
      }));
  }), [choices, groups]);

  const unitPriceCents = product.priceCents + selectedAddOns.reduce((sum, option) => {
    if (option.included || option.priceCents === null) return sum;
    return sum + option.priceCents;
  }, 0);

  const setChoice = (group: CustomizationGroup, optionId: string, checked: boolean) => {
    setChoices((current) => {
      const selected = current[group.id] ?? [];
      if (group.mode === "single") return checked ? { ...current, [group.id]: [optionId] } : current;
      if (!checked) return { ...current, [group.id]: selected.filter((id) => id !== optionId) };
      if (group.maxSelections !== undefined && selected.length >= group.maxSelections) return current;
      return { ...current, [group.id]: [...selected, optionId] };
    });
  };

  return (
    <div className={`modal-backdrop${leaving ? " is-leaving" : ""}`} onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}>
      <div
        ref={dialogRef}
        className="product-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-dialog-title"
        aria-describedby={product.description ? "product-dialog-description" : undefined}
        tabIndex={-1}
      >
        <div className="dialog-image">
          <Image src={product.image} alt={product.imageAlt} fill sizes="(max-width: 600px) 100vw, 42vw" />
        </div>
        <button className="dialog-close" type="button" onClick={onClose} aria-label="Fechar detalhes do produto">
          <X size={18} />
        </button>
        <div className="dialog-copy">
          <span className="eyebrow">{product.type === "combo" ? "Combo do cardápio" : groups.length ? "Personalize seu pedido" : "Adicionar ao pedido"}</span>
          <h2 id="product-dialog-title">{product.name}</h2>
          {product.description && <p className="dialog-description" id="product-dialog-description">{product.description}</p>}

          {groups.map((group) => {
            const selectedIds = choices[group.id] ?? [];
            const maxReached = selectedIds.length >= getGroupMaximum(group);
            const minimum = getGroupMinimum(group);
            const groupIsMissing = selectedIds.length < minimum;
            return (
              <section
                className={`option-group${groupIsMissing ? " option-group-required" : ""}`}
                key={group.id}
                role="group"
                aria-labelledby={`group-${group.id}`}
                aria-describedby={`hint-${group.id}`}
              >
                <div className="option-group-head">
                  <div>
                    <h3 id={`group-${group.id}`}>{group.label}</h3>
                    <p id={`hint-${group.id}`}>{getSelectionHint(group)}</p>
                  </div>
                  <span className={`option-group-status${minimum > 0 ? " is-required" : ""}`}>
                    {minimum > 0 ? "Obrigatório" : "Opcional"}
                  </span>
                </div>
                {group.options.length === 0 ? (
                  <p className="empty-options">{group.emptyMessage ?? "Consulte o atendimento sobre as opções disponíveis."}</p>
                ) : (
                  <div className="option-list">
                    {group.options.map((option) => {
                      const checked = selectedIds.includes(option.id);
                      const disabled = group.mode === "multiple" && maxReached && !checked;
                      const priceLabel = getAddOnPriceLabel(option.included === true, option.priceCents);
                      return (
                        <label className={`option-row${checked ? " is-selected" : ""}`} key={option.id}>
                          <input
                            type={group.mode === "single" ? "radio" : "checkbox"}
                            name={group.id}
                            value={option.id}
                            checked={checked}
                            disabled={disabled}
                            onChange={(event) => setChoice(group, option.id, event.target.checked)}
                          />
                          <span className="option-name">{option.name}</span>
                          <span className="option-price">{priceLabel}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
                {group.note && <p className="option-note">{group.note}</p>}
              </section>
            );
          })}

          <section className="observation-section" aria-labelledby="observation-label">
            <div className="observation-heading">
              <label id="observation-label" htmlFor={`product-note-${product.id}`}>Alguma observação?</label>
              <span>Opcional</span>
            </div>
            <textarea
              id={`product-note-${product.id}`}
              className="observation-input"
              value={note}
              maxLength={MAX_NOTE_LENGTH}
              onChange={(event) => setNote(event.target.value.slice(0, MAX_NOTE_LENGTH))}
              placeholder="Ex.: retirar algum ingrediente, se desejar"
              rows={3}
            />
            <p className="observation-counter" aria-live="polite">{note.length}/{MAX_NOTE_LENGTH}</p>
          </section>

          <div className="dialog-footer">
            <div className="dialog-price" aria-live="polite">
              <span>Valor unitário</span>
              <strong>{formatCurrency(unitPriceCents)}</strong>
            </div>
            <button
              className="button-primary"
              type="button"
              disabled={missingRequired}
              onClick={() => onAdd(product, selectedAddOns, note.trim().slice(0, MAX_NOTE_LENGTH))}
            >
              <Check size={16} /> Adicionar ao pedido
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
