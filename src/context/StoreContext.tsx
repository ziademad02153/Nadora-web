"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import {
  INITIAL_PRODUCTS,
  Product,
  SITE_DEFAULTS,
  calculateShippingFee,
  calculateCartItemTotal,
  calculateDecemberGifts,
  EarnedGift,
} from "@/lib/products";
import { Order, OrderStatus } from "@/lib/supabase";
import { DICT, Lang } from "@/lib/i18n";

export interface CartItem {
  product: Product;
  quantity: number;
}

interface StoreContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (typeof DICT)["ar"] | (typeof DICT)["en"];
  products: Product[];
  updateProduct: (id: string, patch: Partial<Product>) => void;
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, qty?: number) => void;
  updateQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  shippingFee: number;
  setShippingFee: (fee: number) => void;
  subtotal: number;
  total: number;
  gifts: EarnedGift[];
  cartCount: number;
  orders: Order[];
  createOrder: (
    order: Order
  ) => Promise<{ ok: boolean; order?: Order; error?: string }>;
  updateOrderStatus: (
    orderNumber: string,
    status: OrderStatus,
    bostaTrackingNumber?: string,
    bostaTrackingUrl?: string
  ) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const DEMO_ORDERS: Order[] = [
  {
    id: "ord-demo-1",
    orderNumber: "NDR-1042",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    status: "shipped_bosta",
    firstName: "سارة",
    lastName: "محمود",
    phone: "01012345678",
    cityCode: "EG-01",
    cityNameAr: "القاهرة",
    cityNameEn: "Cairo",
    zone: "المعادي",
    streetAddress: "شارع 9",
    buildingNumber: "24",
    floor: "3",
    apartment: "11",
    paymentMethod: "cod",
    items: [
      {
        productId: "nadora-bundle-lemon",
        slug: "nadora-lemon-bundle",
        nameAr: "مجموعة نادورا رائحة الليمون",
        nameEn: "NadoRa Lemon Fresh Bundle (Gel + Salt)",
        price: 330,
        quantity: 1,
        image: "/images/bundle-lemon.jpg",
      },
    ],
    subtotal: 330,
    discount: 0,
    shippingFee: 60,
    total: 390,
    bostaTrackingNumber: "BST-88492014",
    bostaStatus: "Out for delivery",
  },
  {
    id: "ord-demo-2",
    orderNumber: "NDR-1043",
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    status: "pending",
    firstName: "كريم",
    lastName: "طارق",
    phone: "01198765432",
    cityCode: "EG-02",
    cityNameAr: "الجيزة",
    cityNameEn: "Giza",
    zone: "الشيخ زايد",
    streetAddress: "الحي الثامن، مجاورة 2",
    buildingNumber: "18",
    floor: "1",
    apartment: "2",
    paymentMethod: "transfer",
    transferReference: "InstaPay-993812",
    items: [
      {
        productId: "nadora-gel-750",
        slug: "nadora-dishwasher-gel",
        nameAr: "جل نادورا (منظف وملمع)",
        nameEn: "NadoRa Dishwasher Gel (2-in-1)",
        price: 200,
        quantity: 2,
        image: "/images/gel-citrus.jpg",
      },
    ],
    subtotal: 400,
    discount: 0,
    shippingFee: 60,
    total: 460,
  },
];

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("ar");
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [, setShippingFee] = useState<number>(SITE_DEFAULTS.shippingFee);
  const [orders, setOrders] = useState<Order[]>(DEMO_ORDERS);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("nadora_lang") as Lang | null;
      if (savedLang === "ar" || savedLang === "en") {
        setLangState(savedLang);
      }
      // Product data (prices, names, images) always comes from the current
      // deployment. Older versions saved the whole catalogue in localStorage,
      // which kept returning visitors on old prices; remove those copies.
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && key.startsWith("nadora_products")) localStorage.removeItem(key);
      }
      localStorage.removeItem("nadora_shipping");

      // The cart keeps only product ids and quantities from storage; product
      // details are re-attached from the current catalogue.
      const savedCart = localStorage.getItem("nadora_cart");
      if (savedCart) {
        const parsed = JSON.parse(savedCart) as {
          product?: { id?: string };
          productId?: string;
          quantity?: number;
        }[];
        if (Array.isArray(parsed)) {
          const restored: CartItem[] = [];
          for (const entry of parsed) {
            const id = entry?.productId ?? entry?.product?.id;
            const product = INITIAL_PRODUCTS.find((p) => p.id === id);
            const quantity = Number(entry?.quantity);
            if (product && Number.isFinite(quantity) && quantity > 0) {
              restored.push({ product, quantity: Math.floor(quantity) });
            }
          }
          setCart(restored);
        }
      }

      const savedOrders = localStorage.getItem("nadora_orders");
      if (savedOrders) setOrders(JSON.parse(savedOrders));
    } catch {
      // Ignore storage errors
    }
    setHydrated(true);

    // Sync live Bosta warehouse stock so out-of-stock SKUs are marked automatically
    fetch("/api/bosta/stock")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.ok && data?.stock) {
          setProducts((prev) =>
            prev.map((p) => {
              const live = data.stock[p.sku];
              if (!live) return p;
              return { ...p, stock: live.availableQuantity };
            })
          );
          setCart((prev) =>
            prev
              .map((item) => {
                const live = data.stock[item.product.sku];
                if (!live) return item;
                const maxQty = Math.max(0, live.availableQuantity);
                return {
                  product: { ...item.product, stock: maxQty },
                  quantity: Math.min(item.quantity, maxQty),
                };
              })
              .filter((item) => item.quantity > 0)
          );
        }
      })
      .catch(() => {});
  }, []);

  // Sync HTML dir & lang
  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    localStorage.setItem("nadora_lang", lang);
  }, [lang, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(
      "nadora_cart",
      JSON.stringify(
        cart.map((i) => ({ productId: i.product.id, quantity: i.quantity }))
      )
    );
  }, [cart, hydrated]);

  useEffect(() => {
    if (hydrated) localStorage.setItem("nadora_orders", JSON.stringify(orders));
  }, [orders, hydrated]);

  const setLang = useCallback((l: Lang) => setLangState(l), []);
  const toggleLang = useCallback(
    () => setLangState((prev) => (prev === "ar" ? "en" : "ar")),
    []
  );

  const addToCart = useCallback((product: Product, qty = 1) => {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        const capped = Math.min(product.stock, existing.quantity + qty);
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: capped } : i
        );
      }
      return [...prev, { product, quantity: Math.min(product.stock, qty) }];
    });
    setIsCartOpen(true);
  }, []);

  const updateQty = useCallback((productId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId
          ? { ...i, quantity: Math.min(i.product.stock, qty) }
          : i
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const updateProduct = useCallback((id: string, patch: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
  }, []);

  const createOrder = useCallback(
    async (
      order: Order
    ): Promise<{ ok: boolean; order?: Order; error?: string }> => {
      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(order),
        });
        const data = await res.json();
        if (!res.ok || !data?.ok) {
          return {
            ok: false,
            error:
              data?.error ||
              "تعذر تأكيد الطلب مع شركة الشحن حالياً، يرجى المحاولة مرة أخرى",
          };
        }

        const savedOrder: Order = data.order || order;
        setOrders((prev) => [savedOrder, ...prev]);
        setProducts((prev) =>
          prev.map((p) => {
            const ordered = savedOrder.items.find((i) => i.productId === p.id);
            if (!ordered) return p;
            return { ...p, stock: Math.max(0, p.stock - ordered.quantity) };
          })
        );
        return { ok: true, order: savedOrder };
      } catch {
        return {
          ok: false,
          error: "تعذر الاتصال بالسيرفر لإتمام الطلب، يرجى التحقق من الإنترنت",
        };
      }
    },
    []
  );

  const updateOrderStatus = useCallback(
    (
      orderNumber: string,
      status: OrderStatus,
      bostaTrackingNumber?: string,
      bostaTrackingUrl?: string
    ) => {
      setOrders((prev) =>
        prev.map((o) =>
          o.orderNumber === orderNumber
            ? {
                ...o,
                status,
                ...(bostaTrackingNumber ? { bostaTrackingNumber } : {}),
                ...(bostaTrackingUrl ? { bostaTrackingUrl } : {}),
              }
            : o
        )
      );
    },
    []
  );

  const subtotal = cart.reduce(
    (sum, item) =>
      sum + calculateCartItemTotal(item.product.id, item.quantity, item.product.price),
    0
  );
  const computedShippingFee = calculateShippingFee(subtotal);
  const total = subtotal + computedShippingFee;
  const gifts = calculateDecemberGifts(
    cart.map((c) => ({ productId: c.product.id, quantity: c.quantity }))
  );
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t: DICT[lang],
        products,
        updateProduct,
        cart,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        shippingFee: computedShippingFee,
        setShippingFee,
        subtotal,
        total,
        gifts,
        cartCount,
        orders,
        createOrder,
        updateOrderStatus,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
