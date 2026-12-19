"use client";

import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from "react";
import type { ProductData } from "@/lib/dummy-data";
import { maxStockFor, isOutOfStock } from "@/lib/cart-stock";
import type { CustomerOrderInfo } from "@/lib/whatsapp-order";

export interface CartItem {
  product: ProductData;
  quantity: number;
}

// CustomerOrderInfo dan builder pesan WhatsApp kini hidup di
// @/lib/whatsapp-order — modul .ts murni agar bisa diuji langsung dengan
// vitest (lingkungan node tidak bisa parse JSX). Re-export di sini agar
// pemanggil lama (import { buildWhatsAppOrderUrl } from "@/lib/cart-context")
// tetap kompatibel.
export type { CustomerOrderInfo };

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  initialStep: "cart" | "checkout";
  setInitialStep: (step: "cart" | "checkout") => void;
  // true bila item benar-benar masuk/ter-update; false bila produk habis —
  // pemanggil boleh menahan feedback "DITAMBAHKAN!" agar tidak menyesatkan.
  addItem: (product: ProductData, qty?: number) => boolean;
  buyNow: (product: ProductData) => boolean;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalCount: number;
  totalAmount: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "sigitos_cart_v2";

// Logika stok (maxStockFor / isOutOfStock) ada di @/lib/cart-stock — modul .ts
// murni agar bisa diuji langsung (vitest environment node tidak bisa parse JSX).

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [initialStep, setInitialStep] = useState<"cart" | "checkout">("cart");
  const [mounted, setMounted] = useState(false);

  // Cart dibaca SETELAH mount (initializer di useState → render pertama server
  // vs klien berbeda = hydration mismatch). Solusi idiomatik: external store
  // (useSyncExternalStore), tapi mutasi in-app (addItem/dll) menulis localStorage
  // di tab yang sama tanpa memicu 'storage' event — butuh custom store event;
  // migrasi cart/theme/i18n adalah utang terpisah (lihat plan doc).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    try {
      localStorage.removeItem("sigitos_cart_v1");
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          // Shape-validate: payload lama/korup tanpa product.id membuat render crash
          setItems(
            parsed.filter(
              (it): it is CartItem =>
                it &&
                typeof it === "object" &&
                it.product &&
                typeof it.product.id === "string" &&
                // qty>=1: payload hasil bug qty-0 (produk habis) tidak boleh
                // dihidupkan kembali dari localStorage — baris zombie.
                typeof it.quantity === "number" &&
                it.quantity >= 1 &&
                // Produk afiliasi/eksternal tidak pernah masuk keranjang/checkout
                // lokal — pembelian selalu langsung di partner.
                it.product.purchaseType !== "affiliate" &&
                it.product.purchaseType !== "external" &&
                it.product.purchaseType !== "referral" &&
                // Produk pensiun tidak boleh hidup lagi dari cart lama.
                it.product.slug !== "template-portfolio-notion" &&
                it.product.slug !== "ebook-belajar-freelance" &&
                it.product.slug !== "gemini-pro-18-bulan"
            )
          );
        }
      }
    } catch {
      // Ignore parse error
    }
  }, []);

  // Save cart to localStorage on changes
  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage error
    }
  }, [items, mounted]);

  const addItem = useCallback((product: ProductData, qty = 1) => {
    if (product.purchaseType === "affiliate" || product.purchaseType === "external" || product.purchaseType === "referral") return false;
    // Produk habis ditolak di sini (bukan hanya di tombol UI) — pertahanan
    // bila produk di-disable lewat rute lain atau stok berubah setelah render.
    if (isOutOfStock(product)) return false;
    setItems((prev) => {
      const existingIdx = prev.findIndex((i) => i.product.id === product.id);
      const maxStock = maxStockFor(product);
      if (existingIdx >= 0) {
        const updated = [...prev];
        const newQty = updated[existingIdx].quantity + qty;
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: Math.min(newQty, maxStock),
        };
        return updated;
      }
      return [...prev, { product, quantity: Math.min(qty, maxStock) }];
    });
    setInitialStep("cart");
    setIsOpen(true);
    return true;
  }, []);

  const buyNow = useCallback((product: ProductData) => {
    if (product.purchaseType === "affiliate" || product.purchaseType === "external" || product.purchaseType === "referral") return false;
    if (isOutOfStock(product)) return false;
    const maxStock = maxStockFor(product);
    if (maxStock <= 0) return false;
    setItems((prev) => {
      const existingIdx = prev.findIndex((i) => i.product.id === product.id);
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          product,
          quantity: Math.min(Math.max(1, updated[existingIdx].quantity), maxStock),
        };
        return updated;
      }
      return [...prev, { product, quantity: 1 }];
    });
    setInitialStep("checkout");
    setIsOpen(true);
    return true;
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.product.id !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((i) => {
        if (i.product.id === productId) {
          const maxStock = maxStockFor(i.product);
          return { ...i, quantity: Math.min(quantity, maxStock) };
        }
        return i;
      })
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalCount = useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items]);

  const totalAmount = useMemo(() => {
    return items.reduce((sum, item) => {
      const unitPrice = item.product.priceAmount || 0;
      return sum + unitPrice * item.quantity;
    }, 0);
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      isOpen,
      setIsOpen,
      initialStep,
      setInitialStep,
      addItem,
      buyNow,
      removeItem,
      updateQuantity,
      clearCart,
      totalCount,
      totalAmount,
    }),
    [items, isOpen, initialStep, addItem, buyNow, removeItem, updateQuantity, clearCart, totalCount, totalAmount]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}

export { formatIdr, buildWhatsAppOrderUrl, buildSingleProductWhatsAppUrl } from "@/lib/whatsapp-order";
