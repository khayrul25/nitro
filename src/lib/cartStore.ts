import { useSyncExternalStore } from "react";

import { PRODUCTS } from "@/data/products";
import type { Product } from "@/types";

/*
 * A small demo cart: quantities by product id, kept in localStorage and
 * shared between tabs. Built on useSyncExternalStore, so components read it
 * without a provider, and the server render always sees an empty cart (the
 * real contents appear right after hydration, without a mismatch).
 */

const STORAGE_KEY = "nitro-cart";
const MAX_QUANTITY = 99;

type Quantities = Readonly<Record<string, number>>;

export interface CartState {
  quantities: Quantities;
  /** The last product added, for the confirmation message. */
  lastAdded: { id: string; at: number } | null;
}

export interface CartLine {
  product: Product;
  quantity: number;
}

const EMPTY: CartState = Object.freeze({ quantities: {}, lastAdded: null });
const PRODUCT_BY_ID = new Map(PRODUCTS.map((product) => [product.id, product]));

let state: CartState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

/** Keep only known products with sensible whole quantities. */
function sanitise(value: unknown): Quantities {
  if (typeof value !== "object" || value === null) return {};
  const quantities: Record<string, number> = {};
  for (const [id, quantity] of Object.entries(value)) {
    if (!PRODUCT_BY_ID.has(id) || typeof quantity !== "number") continue;
    const whole = Math.min(MAX_QUANTITY, Math.floor(quantity));
    if (whole > 0) quantities[id] = whole;
  }
  return quantities;
}

function read(): Quantities {
  try {
    return sanitise(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}"));
  } catch {
    return {};
  }
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  state = { quantities: read(), lastAdded: null };
}

function emit() {
  listeners.forEach((listener) => listener());
}

function commit(quantities: Quantities, lastAdded = state.lastAdded) {
  state = { quantities, lastAdded };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(quantities));
  } catch {
    // Storage full or blocked (private mode): the cart still works for this visit.
  }
  emit();
}

function onStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY) return;
  state = { quantities: read(), lastAdded: state.lastAdded };
  emit();
}

function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): CartState {
  load();
  return state;
}

const getServerSnapshot = (): CartState => EMPTY;

export const cart = {
  add(id: string) {
    load();
    const current = state.quantities[id] ?? 0;
    commit(
      { ...state.quantities, [id]: Math.min(MAX_QUANTITY, current + 1) },
      { id, at: Date.now() },
    );
  },
  setQuantity(id: string, quantity: number) {
    load();
    const next: Record<string, number> = { ...state.quantities };
    if (quantity > 0) next[id] = Math.min(MAX_QUANTITY, Math.floor(quantity));
    else delete next[id];
    commit(next);
  },
  remove(id: string) {
    cart.setQuantity(id, 0);
  },
};

/** The cart's lines in catalogue order, with the item count and total. */
export function useCart() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const lines: CartLine[] = PRODUCTS.flatMap((product) => {
    const quantity = snapshot.quantities[product.id];
    return quantity ? [{ product, quantity }] : [];
  });

  return {
    lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    total: lines.reduce(
      (sum, line) => sum + line.quantity * line.product.price,
      0,
    ),
    lastAdded: snapshot.lastAdded,
  };
}

export const productById = (id: string): Product | undefined =>
  PRODUCT_BY_ID.get(id);
