export type CategoryId =
  | "shake-protein"
  | "juices"
  | "fruits-fit"
  | "mango"
  | "beverages"
  | "acai-fresh";

export type ProductType = "single" | "combo";
export type Availability = "available" | "unavailable";
export type SelectionMode = "single" | "multiple";

export interface Category {
  id: CategoryId;
  label: string;
  shortLabel: string;
}

export interface CustomizationOption {
  id: string;
  name: string;
  /** null means the business has not configured a price yet. */
  priceCents: number | null;
  included?: boolean;
}

export interface CustomizationGroup {
  id: string;
  label: string;
  mode: SelectionMode;
  options: CustomizationOption[];
  required?: boolean;
  minSelections?: number;
  maxSelections?: number;
  emptyMessage?: string;
  note?: string;
}

export interface ProductCustomization {
  title: string;
  description?: string;
  groups: CustomizationGroup[];
}

export interface Product {
  id: string;
  name: string;
  categoryId: CategoryId;
  description: string;
  priceCents: number;
  image: string;
  imageAlt: string;
  ingredients?: string[];
  composition?: string[];
  volume?: string;
  weight?: string;
  nutrition?: string;
  storage?: string;
  availability: Availability;
  type: ProductType;
  customization?: ProductCustomization;
  featured?: boolean;
}

export interface SelectedAddOn {
  groupId: string;
  groupLabel: string;
  optionId: string;
  name: string;
  priceCents: number | null;
  included: boolean;
}

export interface CartLine {
  key: string;
  productId: string;
  quantity: number;
  basePriceCents: number;
  selectedAddOns: SelectedAddOn[];
  note: string;
}

export interface StoredCart {
  version: 1;
  items: CartLine[];
}
