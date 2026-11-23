"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { CartLine, Product, SelectedAddOn, StoredCart } from "@/types/catalog";

const STORAGE_KEY = "mangaef-order-cart-v1";
const CART_VERSION = 1;
const MAX_QUANTITY = 99;
const MAX_NOTE_LENGTH = 300;

type AddToCartResult = "added" | "unavailable";

function normalizeNote(value: unknown): string {
  return typeof value === "string" ? value.trim().slice(0, MAX_NOTE_LENGTH) : "";
}

function createLineKey(productId: string, addOns: SelectedAddOn[], note: string): string {
  const choices = addOns.map((item) => `${item.groupId}:${item.optionId}`).sort();
  return JSON.stringify([productId, choices, note]);
}

function normalizeStoredCart(raw: string, productById: Map<string, Product>): CartLine[] {
  try {
    const parsed = JSON.parse(raw) as Partial<StoredCart>;
    if (parsed.version !== CART_VERSION || !Array.isArray(parsed.items)) return [];

    const normalized = parsed.items.flatMap((candidate) => {
      if (!candidate || typeof candidate !== "object") return [];
      const item = candidate as Partial<CartLine>;
      const product = typeof item.productId === "string" ? productById.get(item.productId) : undefined;
      if (!product || product.availability !== "available") return [];
      if (!Number.isInteger(item.quantity) || (item.quantity ?? 0) < 1) return [];

      const configuredGroups = product.customization?.groups ?? [];
      const countsByGroup = new Map<string, number>();
      const seenOptions = new Set<string>();
      const selectedAddOns: SelectedAddOn[] = [];
      if (Array.isArray(item.selectedAddOns)) {
        for (const selection of item.selectedAddOns) {
          if (!selection || typeof selection !== "object") continue;
          const candidateSelection = selection as Partial<SelectedAddOn>;
          if (typeof candidateSelection.groupId !== "string" || typeof candidateSelection.optionId !== "string") continue;
          const group = configuredGroups.find((entry) => entry.id === candidateSelection.groupId);
          const option = group?.options.find((entry) => entry.id === candidateSelection.optionId);
          if (!group || !option) continue;
          const count = countsByGroup.get(group.id) ?? 0;
          const uniqueKey = `${group.id}:${option.id}`;
          if (seenOptions.has(uniqueKey)) continue;
          if (group.mode === "single" && count >= 1) continue;
          if (group.maxSelections !== undefined && count >= group.maxSelections) continue;
          seenOptions.add(uniqueKey);
          countsByGroup.set(group.id, count + 1);
          selectedAddOns.push({
            groupId: group.id,
            groupLabel: group.label,
            optionId: option.id,
            name: option.name,
            priceCents: option.priceCents,
            included: option.included === true,
          });
        }
      }
      const missingRequired = configuredGroups.some((group) => {
        const minimum = group.minSelections ?? (group.required ? 1 : 0);
        return (countsByGroup.get(group.id) ?? 0) < minimum;
      });
      if (missingRequired) return [];

      const note = normalizeNote(item.note);
      return [{
        key: createLineKey(product.id, selectedAddOns, note),
        productId: product.id,
        quantity: Math.min(item.quantity ?? 1, MAX_QUANTITY),
        basePriceCents: product.priceCents,
        selectedAddOns,
        note,
      }];
    });

    return normalized;
  } catch {
    return [];
  }
}

export function useCart(products: Product[]) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const productById = useMemo(() => new Map(products.map((product) => [product.id, product])), [products]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setItems(normalizeStoredCart(saved, productById));
    } catch {
      setItems([]);
    } finally {
      setIsHydrated(true);
    }
  }, [productById]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      const payload: StoredCart = { version: CART_VERSION, items };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // A blocked or full localStorage should not prevent the current order session.
    }
  }, [items, isHydrated]);

  const addToCart = useCallback((product: Product, selectedAddOns: SelectedAddOn[] = [], rawNote = ""): AddToCartResult => {
    if (product.availability !== "available") return "unavailable";
    const note = normalizeNote(rawNote);
    const key = createLineKey(product.id, selectedAddOns, note);
    setItems((current) => {
      const existing = current.find((line) => line.key === key);
      if (existing) {
        return current.map((line) => line.key === key
          ? { ...line, quantity: Math.min(line.quantity + 1, MAX_QUANTITY) }
          : line);
      }
      return [...current, {
        key,
        productId: product.id,
        quantity: 1,
        basePriceCents: product.priceCents,
        selectedAddOns,
        note,
      }];
    });
    return "added";
  }, []);

  const removeLine = useCallback((key: string) => {
    setItems((current) => current.filter((line) => line.key !== key));
  }, []);

  const changeQuantity = useCallback((key: string, change: -1 | 1) => {
    setItems((current) => current.flatMap((line) => {
      if (line.key !== key) return [line];
      const nextQuantity = line.quantity + change;
      if (nextQuantity < 1) return [];
      return [{ ...line, quantity: Math.min(nextQuantity, MAX_QUANTITY) }];
    }));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    items,
    itemCount,
    isHydrated,
    addToCart,
    removeLine,
    changeQuantity,
    clearCart,
  };
}
