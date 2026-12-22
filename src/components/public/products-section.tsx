"use client";

import React, { useRef, useState, useMemo, useEffect } from "react";
import {
  ArrowUpRight,
  Package,
  ShoppingCart,
  Search,
  MessageCircle,
  Sparkles,
  Layers,
  ArrowUpDown,
  Tag,
  Check,
  ExternalLink,
  ArrowRight,
  Zap,
  LayoutGrid,
  List as ListIcon,
  FolderOpen,
} from "lucide-react";
import Link from "next/link";
import { ProductData, ProfileData } from "@/lib/dummy-data";
import { storeName } from "@/lib/store";
import { getProductSlug } from "@/lib/product-link";
import { useTranslation } from "@/lib/i18n";
import { useFeature } from "@/lib/features-context";
import { OSWindow } from "@/components/public/os/os-window";
import { ShareButton } from "@/components/public/share-button";
import { OrderTrackerModal } from "@/components/public/order-tracker-modal";
import { useCart, buildSingleProductWhatsAppUrl } from "@/lib/cart-context";
import { getStoreConfig, type StoreConfig } from "@/lib/order-actions";
import { PriceStack } from "@/components/public/price-stack";
import { priceLabelFor } from "@/lib/price-label";
import { isPublished } from "@/lib/public-catalog";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ProductsSectionProps {
  products: ProductData[];
  profile?: ProfileData;
  /** Bila true, terapkan layout rapat & proporsional untuk tampilan di dalam window desktop. */
  compact?: boolean;
}

export function ProductsSection({ products: propProducts, profile, compact = false }: ProductsSectionProps) {
  const { t, language } = useTranslation();
  const { addItem, buyNow, totalCount, setIsOpen } = useCart();
  const [storeConfig, setStoreConfig] = useState<StoreConfig | null>(null);

  useEffect(() => {
    let mounted = true;
    getStoreConfig()
      .then((cfg) => {
        if (mounted && cfg) setStoreConfig(cfg);
      })
      .catch(() => { });
    return () => {
      mounted = false;
    };
  }, []);

  // Gate feature flag (settings.features): saat OFF, tombol keranjang dan
  // tombol "Tambah ke Keranjang" per produk disembunyikan; addItem dan
  // setIsOpen(true) tak pernah dipanggil.
  const enableStoreCartFlag = useFeature("enable_store_cart");
  const enableStoreCart = enableStoreCartFlag && (propProducts || []).some((p) => p.purchaseType !== "affiliate" && p.purchaseType !== "external" && p.purchaseType !== "referral");

  const containerRef = useRef<HTMLElement>(null);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const INITIAL_LIMIT = 6;
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<"default" | "price_asc" | "price_desc">("default");
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_LIMIT);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // State untuk modal Lacak_Pesanan.exe
  const [showTrackerModal, setShowTrackerModal] = useState(false);

  // Tanpa fallback dummy: katalog kosong ditampilkan jujur sebagai empty state
  const allProducts = ((propProducts && Array.isArray(propProducts)) ? propProducts : []).filter(isPublished);

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    allProducts.forEach((p) => {
      if (p.category && p.category.trim()) {
        set.add(p.category.trim());
      }
    });
    return Array.from(set);
  }, [allProducts]);

  // Filter & sort products
  const filteredProducts = useMemo(() => {
    return allProducts
      .filter((p) => {
        const matchesCategory =
          selectedCategory === "all" ||
          (p.category && p.category.toLowerCase() === selectedCategory.toLowerCase());
        const q = searchQuery.trim().toLowerCase();
        const matchesQuery =
          !q ||
          p.title.toLowerCase().includes(q) ||
          (p.titleEn && p.titleEn.toLowerCase().includes(q)) ||
          p.description.toLowerCase().includes(q) ||
          (p.descriptionEn && p.descriptionEn.toLowerCase().includes(q)) ||
          (p.category && p.category.toLowerCase().includes(q));
        return matchesCategory && matchesQuery;
      })
      .sort((a, b) => {
        if (sortBy === "price_asc") {
          return (a.priceAmount || 0) - (b.priceAmount || 0);
        }
        if (sortBy === "price_desc") {
          return (b.priceAmount || 0) - (a.priceAmount || 0);
        }
        return (a.order ?? 0) - (b.order ?? 0);
      });
  }, [allProducts, selectedCategory, searchQuery, sortBy]);

  const displayedProducts = useMemo(() => {
    return filteredProducts.slice(0, visibleCount);
  }, [filteredProducts, visibleCount]);

  useGSAP(
    () => {
      if (viewMode === "grid") {
        gsap.from(".sigit-product-card", {
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 80%",
            toggleActions: "play none none none",
          },
          opacity: 0,
          y: 40,
          stagger: 0.1,
          duration: 0.7,
          ease: "power3.out",
          clearProps: "all",
        });
      }
    },
    { scope: containerRef, dependencies: [selectedCategory, sortBy, viewMode, visibleCount] }
  );

  const handleAddToCart = (product: ProductData) => {
    // addItem mengembalikan false bila produk habis — jangan beri flash
    // "DITAMBAHKAN!" yang menyesatkan (tombol disabled, tapi pertahanan kedua).
    if (!addItem(product, 1)) return;
    setJustAddedId(product.id);
    setTimeout(() => setJustAddedId(null), 1500);
  };

  return (
    <section ref={containerRef} id="produk" className={`relative scroll-mt-14 ${compact ? "py-2 sm:py-4" : "py-8 md:py-14"}`}>
      <div className={`max-w-7xl mx-auto px-2 sm:px-4 ${compact ? "space-y-3 sm:space-y-4" : "space-y-6"}`}>
        {/* Store Header with Floating Cart Access */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border/80 pb-4">
          <div>
            <div className="flex items-center gap-2 mb-2 font-pixel text-xs text-[var(--vt-blue)]">
              <span className="h-2 w-2 rounded-full bg-[var(--vt-blue)] animate-pulse" />
              <span>{`${storeName(language === "en")} // ${t.products_badge}`}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-display tracking-tight text-[var(--vt-ink)]">
              {t.products_title}
            </h2>
            <p className="text-xs sm:text-sm font-mono text-[var(--vt-ink)] font-medium mt-1 max-w-2xl">
              {t.products_subtitle}
            </p>
          </div>

          {/* Quick Actions: Lacak Pesanan, Share & Cart Trigger */}
          <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
            <ShareButton
              title={language === "en" ? `Sigit Adi Digital Store: ${profile?.name || "Sigit Adi Irianto"}` : `Toko Digital & Tools Developer: ${profile?.name || "Sigit Adi Irianto"}`}
              url="/toko"
              summary={
                language === "en"
                  ? "Browse high-quality digital products, Next.js boilerplates, ready-to-use source code, SaaS templates, and developer tools curated by Sigit Adi Irianto."
                  : "Dapatkan produk digital berkualitas, boilerplates Next.js, source code siap pakai, template SaaS, dan tools developer praktis untuk mempercepat pengembangan aplikasi."
              }
              badge={language === "en" ? "STORE" : "TOKO"}
              thumbnailUrl="/toko/opengraph-image"
              buttonText={language === "en" ? "Share Store" : "Bagikan Toko"}
              className="vt-btn vt-btn-chrome px-3 py-2 text-xs font-mono font-bold shadow-sm min-h-[44px] sm:min-h-0"
            />

            <button
              type="button"
              onClick={() => setShowTrackerModal(true)}
              className="vt-btn vt-btn-chrome px-3 py-2 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer shadow-sm hover:border-[var(--vt-cyan)] min-h-[44px] sm:min-h-0"
              title={language === "en" ? "Track order status by invoice" : "Lacak status pesanan invoice"}
            >
              <Search className="h-3.5 w-3.5 text-[var(--vt-cyan)]" />
              <span>{language === "en" ? "Track Order" : "Lacak Pesanan"}</span>
            </button>

            {enableStoreCart && !storeConfig?.whatsappOnlyMode && (
              <button
                type="button"
                onClick={() => setIsOpen(true)}
                className={`group vt-btn vt-btn-pink min-h-[44px] px-3.5 py-2 text-xs font-mono font-bold flex items-center gap-2 cursor-pointer shadow-md transition-all ${totalCount > 0 ? "animate-pulse ring-2 ring-primary" : ""
                  }`}
                title={language === "en" ? "Open Shopping Cart" : "Buka Keranjang Belanja"}
              >
                <ShoppingCart className="h-4 w-4" />
                <span>{language === "en" ? "Cart.zip" : "Keranjang"}</span>
                <span className="px-1.5 py-0.2 rounded-xs bg-white text-black font-extrabold text-[11px]">
                  {totalCount}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Search, Filter & Sort Toolbar */}
        <div className="p-3 bg-[var(--vt-card)] vt-card-inset rounded-xs border border-[var(--vt-edge-lo-2)] space-y-3 font-mono text-xs">
          <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={language === "en" ? "Search..." : "Cari..."}
                className="w-full pl-8 pr-3 py-1.5 min-h-[44px] sm:min-h-0 bg-[var(--vt-paper)] border border-[var(--vt-edge-lo-2)] rounded-xs text-xs outline-none focus:border-primary"
              />
            </div>

            {/* Sort Select & View Mode Toggle */}
            <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
              <div className="flex items-center gap-1.5">
                <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
                <select
                  value={sortBy}
                  aria-label={language === "en" ? "Sort products" : "Urutkan produk"}
                  onChange={(e) => {
                    setSortBy(e.target.value as typeof sortBy);
                    setVisibleCount(INITIAL_LIMIT);
                  }}
                  className="bg-[var(--vt-paper)] border border-[var(--vt-edge-lo-2)] rounded-xs px-2.5 py-1.5 min-h-[44px] sm:min-h-0 text-xs outline-none font-bold text-[var(--vt-ink)] cursor-pointer"
                >
                  <option value="default">{language === "en" ? "Latest" : "Terbaru"}</option>
                  <option value="price_asc">{language === "en" ? "Lowest" : "Termurah"}</option>
                  <option value="price_desc">{language === "en" ? "Highest" : "Tertinggi"}</option>
                </select>
              </div>

              {/* View Mode Toggle: Grid vs Compact List */}
              <div className="flex items-center border border-[var(--vt-edge-lo-2)] bg-[var(--vt-paper)] p-0.5 rounded-xs">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`p-1.5 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center transition-colors cursor-pointer rounded-2xs ${viewMode === "grid"
                    ? "bg-primary text-primary-foreground font-bold"
                    : "text-muted-foreground hover:text-foreground"
                    }`}
                  title={language === "en" ? "Grid View" : "Tampilan Grid Visual"}
                  aria-label="Grid View"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`p-1.5 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center transition-colors cursor-pointer rounded-2xs ${viewMode === "list"
                    ? "bg-primary text-primary-foreground font-bold"
                    : "text-muted-foreground hover:text-foreground"
                    }`}
                  title={language === "en" ? "Compact Explorer List View" : "Tampilan Berkas Padat (Explorer)"}
                  aria-label="List View"
                >
                  <ListIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 vt-scrollbar">
            <Layers className="h-3.5 w-3.5 text-muted-foreground mr-0.5 shrink-0" />

            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setVisibleCount(INITIAL_LIMIT);
              }}
              className={`px-2.5 py-1 min-h-[44px] sm:min-h-0 inline-flex items-center text-[11px] font-bold rounded-xs cursor-pointer transition-colors shrink-0 ${selectedCategory === "all"
                ? "bg-primary text-primary-foreground font-extrabold shadow-xs"
                : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground border border-border/60"
                }`}
            >
              {language === "en" ? "All" : "Semua"}
            </button>

            {categories.map((cat) => {
              const catLower = cat.toLowerCase();
              const conciseLabel =
                catLower.includes("source code") || catLower.includes("template")
                  ? "Code"
                  : catLower.includes("akun") || catLower.includes("langganan") || catLower.includes("subscription")
                    ? language === "en"
                      ? "Services"
                      : "Layanan"
                    : catLower.includes("tool") || catLower.includes("otomasi")
                      ? "Tools"
                      : cat;

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setVisibleCount(INITIAL_LIMIT);
                  }}
                  className={`px-2.5 py-1 min-h-[44px] sm:min-h-0 inline-flex items-center text-[11px] font-bold rounded-xs cursor-pointer transition-colors shrink-0 ${selectedCategory.toLowerCase() === cat.toLowerCase()
                    ? "bg-primary text-primary-foreground font-extrabold shadow-xs"
                    : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground border border-border/60"
                    }`}
                >
                  {conciseLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Products Grid / List */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-10 vt-card-inset p-6 bg-[var(--vt-card)] rounded-xs border border-dashed border-border font-mono text-xs">
            <Package className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="font-bold text-sm text-[var(--vt-ink)]">
              {allProducts.length === 0
                ? t.products_empty
                : language === "en"
                  ? "No products matched your filter."
                  : "Tidak ada produk yang cocok dengan pencarian."}
            </p>
            <p className="text-[11px] text-muted-foreground mt-1">
              {language === "en" ? "Try another keyword or reset the category." : "Coba kata kunci lain atau pilih Semua Produk."}
            </p>
          </div>
        ) : viewMode === "list" ? (
          /* =======================================================
             COMPACT LIST VIEW (Windows Explorer Details Style)
             ======================================================= */
          <OSWindow
            title="STORE_CATALOG.DIR"
            icon={<FolderOpen className="h-3.5 w-3.5 text-[#ffd400]" />}
            statusText={`Total records: ${filteredProducts.length} items | Showing: ${displayedProducts.length} records`}
            className="w-full shadow-md"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left font-mono text-xs border-collapse">
                <thead>
                  <tr className="bg-[var(--vt-chrome)] border-b-2 border-[var(--vt-edge-lo-2)] text-[10px] text-[var(--vt-ink-mute)] uppercase tracking-wider">
                    <th className="py-2.5 px-3 font-bold">{language === "en" ? "Product / Item" : "Produk / Item"}</th>
                    <th className="py-2.5 px-3 font-bold hidden sm:table-cell">{language === "en" ? "Category" : "Kategori"}</th>
                    <th className="py-2.5 px-3 font-bold">{language === "en" ? "Price" : "Harga"}</th>
                    <th className="py-2.5 px-3 font-bold hidden md:table-cell">Status</th>
                    <th className="py-2.5 px-3 font-bold text-right">{language === "en" ? "Action" : "Aksi"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--vt-edge-hi-2)] bg-[var(--vt-paper)] text-[var(--vt-ink)]">
                  {displayedProducts.map((product) => {
                    const title = language === "en" && product.titleEn ? product.titleEn : product.title;
                    const productUrl = `/toko/${getProductSlug(product)}`;
                    const isOutOfStock = product.stock === 0;

                    return (
                      <tr key={product.id} className="hover:bg-[var(--vt-chrome)] transition-colors group">
                        <td className="py-2.5 px-3">
                          <Link href={productUrl} className="flex items-center gap-2.5 group-hover:text-primary transition-colors">
                            {product.thumbnailUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={product.thumbnailUrl ? (product.thumbnailUrl.includes("images.unsplash.com") ? `${product.thumbnailUrl.split("?")[0]}?w=100&q=75&auto=format&fit=crop` : product.thumbnailUrl) : ""}
                                alt={`${title} — ${product.category || (language === "en" ? "digital product" : "produk digital")}`}
                                loading="lazy"
                                decoding="async"
                                width={32}
                                height={32}
                                className="h-8 w-8 rounded-xs object-cover border border-border shrink-0 bg-muted"
                              />
                            ) : (
                              <Package className="h-5 w-5 text-[#7a5f00] dark:text-[#ffd400] shrink-0" />
                            )}
                            <div className="min-w-0">
                              <span className="font-bold font-display line-clamp-2 text-xs sm:text-sm break-words">
                                {title}
                              </span>
                              <span className="text-xs font-medium text-[var(--vt-ink)] block sm:hidden">
                                {product.category || "General"}
                              </span>
                            </div>
                          </Link>
                        </td>
                        <td className="py-2.5 px-3 hidden sm:table-cell">
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-2xs bg-muted border border-border">
                            {product.category || "General"}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-heading font-bold text-sm text-primary">
                          <PriceStack label={priceLabelFor(product, language === "en", language === "en" ? "Free / Consult" : "Gratis / Diskusi")} periodClassName="text-[11px] font-medium leading-tight text-[var(--vt-ink)]" reservePeriodLine />
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-[10px] hidden md:table-cell">
                          {isOutOfStock ? (
                            <span className="text-red-700 dark:text-red-400 font-bold">{language === "en" ? "Out of Stock" : "Habis"}</span>
                          ) : (
                            <span className="text-emerald-800 dark:text-emerald-300 font-bold">{language === "en" ? "Available" : "Tersedia"}</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {product.ctaUrl && (product.purchaseType === "affiliate" || product.purchaseType === "external" || product.purchaseType === "referral") ? (
                              <a href={product.ctaUrl} target="_blank" rel="noopener noreferrer nofollow sponsored" aria-label={`${language === "en" ? "Buy" : "Beli"} ${title}`} data-analytics-event="buy_click" data-analytics-section="toko" data-analytics-item={product.slug || undefined} data-analytics-label={title} className="vt-btn vt-btn-pink px-2.5 py-1 text-[11px] font-bold cursor-pointer min-h-[44px] sm:min-h-0 inline-flex items-center text-white">
                                <span>{language === "en" ? "Buy" : "Beli"}</span>
                              </a>
                            ) : (
                              <button type="button" onClick={() => buyNow(product)} disabled={isOutOfStock} aria-label={`${language === "en" ? "Buy" : "Beli"} ${title}`} data-analytics-event="buy_click" data-analytics-section="toko" data-analytics-item={product.slug || undefined} data-analytics-label={title} className="vt-btn vt-btn-pink px-2.5 py-1 text-[11px] font-bold cursor-pointer disabled:opacity-40 min-h-[44px] sm:min-h-0">
                                <span>{language === "en" ? "Buy" : "Beli"}</span>
                              </button>
                            )}
                            <Link
                              href={productUrl}
                              aria-label={`${language === "en" ? "View details for" : "Lihat detail"} ${title}`} data-analytics-event="open_click" data-analytics-section="toko" data-analytics-item={product.slug || undefined} data-analytics-label={title}
                              className="vt-btn vt-btn-chrome px-2.5 py-1 text-[11px] font-bold inline-flex items-center gap-1 min-h-[44px] sm:min-h-0 text-[var(--vt-ink)]"
                            >
                              <span>{language === "en" ? "Details" : "Detail"}</span><ArrowUpRight className="h-3 w-3" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </OSWindow>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {displayedProducts.map((product, index) => {
              const title = language === "en" && product.titleEn ? product.titleEn : product.title;
              const description =
                language === "en" && product.descriptionEn ? product.descriptionEn : product.description;
              const productUrl = `/toko/${getProductSlug(product)}`;
              const isAdded = justAddedId === product.id;
              const isOutOfStock = product.stock === 0;

              return (
                <div key={product.id} className="sigit-product-card flex flex-col h-full">
                  <OSWindow
                    title={`Product_Disk_0${index + 1}.zip`}
                    icon={<Package className="h-3 w-3 text-[#ffd400]" />}
                    statusText={
                      product.category
                        ? `Cat: ${product.category} // Ready`
                        : `Release: Ready // Instant Delivery`
                    }
                    className="h-full flex-1"
                    bodyClassName="flex flex-col justify-between h-full space-y-4 p-3 sm:p-4"
                  >
                    <div className="space-y-3">
                      {/* Product Thumbnail with Badges */}
                      <Link
                        href={productUrl}
                        className="relative block aspect-[16/10] overflow-hidden rounded-xs vt-card-inset bg-muted group"
                        aria-label={`${title} details`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={product.thumbnailUrl ? (product.thumbnailUrl.includes("images.unsplash.com") ? `${product.thumbnailUrl.split("?")[0]}?w=600&q=75&auto=format&fit=crop` : product.thumbnailUrl) : ""}
                          alt={`${title} — ${product.category || "produk digital"}`}
                          loading="lazy"
                          decoding="async"
                          width={480}
                          height={300}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />

                        {/* Top Left Promo / Status Badge */}
                        {product.badge && (
                          <div className="absolute bottom-2 left-2 right-2 sm:right-auto sm:max-w-[85%] px-2 py-1 bg-amber-500 text-black text-[11px] leading-snug font-heading font-semibold shadow-md flex items-start gap-1 rounded-xs min-w-0">
                            <Sparkles className="h-2.5 w-2.5 shrink-0" />
                            <span className="min-w-0">{language === "en" && product.badgeEn ? product.badgeEn : product.badge}</span>
                          </div>
                        )}

                        {/* Top Right Price Badge with Compare Price.
                            Harga coret DILUAR badge pink: aturan CSS
                            `.vt-btn-pink span { color: #fff }` memaksa teks
                            di dalamnya putih, jadi coretan putih di atas
                            background pink praktis tak terlihat (item #4
                            audit). Diberi badge chrome sendiri agar kontras. */}
                        <div className="absolute top-2 right-2 flex items-center gap-1.5 max-w-[58%] min-w-0">
                          {product.comparePriceLabel && (
                            <span className="vt-btn vt-btn-chrome hidden min-[430px]:inline-flex px-2 py-1 text-[11px] font-heading font-semibold line-through shadow-sm truncate min-h-[44px] sm:min-h-0">
                              {product.comparePriceLabel}
                            </span>
                          )}
                          <div className="vt-btn vt-btn-pink px-2.5 py-1 text-sm font-heading font-bold shadow-md shrink-0">
                            <PriceStack label={priceLabelFor(product, language === "en", language === "en" ? "Free / Consult" : "Gratis / Diskusi")} align="right" periodClassName="text-[11px] font-medium leading-tight text-white/95" />
                          </div>
                        </div>

                        {/* Stock Warning Overlay */}
                        {product.stock !== null && product.stock !== undefined && (
                          <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/80 text-[10px] font-mono font-bold text-white rounded-xs">
                            {isOutOfStock ? (
                              <span className="text-red-400 font-bold">{language === "en" ? "SOLD OUT" : "HABIS"}</span>
                            ) : product.stock <= 5 ? (
                              <span className="text-amber-300">{language === "en" ? `Only ${product.stock} left!` : `Sisa ${product.stock} unit!`}</span>
                            ) : (
                              <span className="text-emerald-300">{language === "en" ? `Stock: ${product.stock}` : `Stok: ${product.stock}`}</span>
                            )}
                          </div>
                        )}
                      </Link>

                      {/* Product Title */}
                      <div className="space-y-1">
                        {product.category && (
                          <span className="text-xs font-mono font-semibold text-[var(--vt-ink)] uppercase tracking-wider flex items-center gap-1">
                            <Tag className="h-2.5 w-2.5" />
                            {product.category}
                          </span>
                        )}
                        <h3 className="text-base sm:text-lg font-bold font-heading text-[var(--vt-ink)] leading-snug">
                          <Link href={productUrl} className="hover:underline underline-offset-2">
                            {title}
                          </Link>
                        </h3>
                      </div>

                      <p className="text-sm font-mono text-[var(--vt-ink)] font-medium leading-relaxed line-clamp-3">
                        {description}
                      </p>
                    </div>

                    {/* Shop Action Buttons */}
                    <div className="pt-3 border-t border-border/80 space-y-2 font-mono text-xs">
                      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                        {/* 1. Tipe Eksternal / Referral / Affiliate: Langsung ke link tujuan tanpa keranjang/checkout web */}
                        {(product.purchaseType === 'referral' || product.purchaseType === 'affiliate' || product.purchaseType === 'external') ? (
                          <>
                            {product.ctaUrl && (
                              <a
                                href={product.ctaUrl}
                                target="_blank"
                                rel="noopener noreferrer nofollow sponsored"
                                aria-label={`${language === "en" ? "Buy" : "Beli"} ${title}`} data-analytics-event="buy_click" data-analytics-section="toko" data-analytics-item={product.slug || undefined} data-analytics-label={title}
                                className="vt-btn vt-btn-pink flex-1 min-w-0 py-2 px-2.5 font-bold justify-center items-center gap-1.5 cursor-pointer text-white shadow-xs hover:brightness-110 min-h-[44px] sm:min-h-0"
                              >
                                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                                <span className="truncate max-w-[170px]">
                                  {product.purchaseType === 'affiliate'
                                    ? language === "en" ? "Buy" : "Beli"
                                    : product.customButtonLabel ||
                                      (product.purchaseType === 'referral' ? (language === "en" ? "OPEN REFERRAL" : "KODE REFERRAL") :
                                        (language === "en" ? "BUY AT PARTNER" : "BELI DI TOKO RESMI"))}
                                </span>
                              </a>
                            )}
                          </>
                        ) : product.purchaseType === 'freelanceops' ? (
                          /* 2. Jasa Proyek Agency Hub (purchaseType legacy: "freelanceops") */
                          <a
                            href={product.ctaUrl || 'https://agency.sigitadi.id/'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="vt-btn vt-btn-pink flex-1 min-w-0 py-2 px-2.5 font-bold justify-center items-center gap-1.5 cursor-pointer text-white shadow-xs hover:brightness-110 min-h-[44px] sm:min-h-0"
                          >
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{product.customButtonLabel || (language === "en" ? "START PROJECT" : "MULAI PROYEK")}</span>
                          </a>
                        ) : product.purchaseType === 'whatsapp_custom' ? (
                          /* 3. Pesanan Khusus / Nego / Konsultasi WhatsApp */
                          <a
                            href={buildSingleProductWhatsAppUrl(product.customWhatsapp || profile?.phone || '', product, language === "en" ? "en" : "id")}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={language === "en" ? `Inquire about ${product.title} on WhatsApp` : `Konsultasi ${product.title} via WhatsApp`}
                            className="vt-btn vt-btn-pink flex-1 min-w-0 py-2 px-2.5 font-bold justify-center items-center gap-1.5 cursor-pointer text-white shadow-xs hover:brightness-110 min-h-[44px] sm:min-h-0"
                          >
                            <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{product.customButtonLabel || (language === "en" ? "CUSTOM INQUIRY" : "KONSULTASI KHUSUS")}</span>
                          </a>
                        ) : storeConfig?.whatsappOnlyMode ? (
                          /* 4. Global WhatsApp Only Mode: Seluruh produk langsung diarahkan ke WA */
                          <a
                            href={buildSingleProductWhatsAppUrl(product.customWhatsapp || profile?.phone || '', product, language === "en" ? "en" : "id")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="vt-btn vt-btn-pink flex-1 min-w-0 py-2 px-2.5 font-bold justify-center items-center gap-1.5 cursor-pointer text-white shadow-xs hover:brightness-110 min-h-[44px] sm:min-h-0"
                          >
                            <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{language === "en" ? "ORDER VIA WA" : "PESAN VIA WA"}</span>
                          </a>
                        ) : (
                          /* 5. Alur Standar Web Toko: Beli Langsung (Express) + Ikon Keranjang + Ikon WA */
                          <>
                            {/* Tombol Utama: Beli Langsung (Express Checkout) */}
                            <button
                              type="button"
                              disabled={isOutOfStock}
                              onClick={() => buyNow(product)}
                              aria-label={`${language === "en" ? "Buy" : "Beli"} ${title}`} data-analytics-event="buy_click" data-analytics-section="toko" data-analytics-item={product.slug || undefined} data-analytics-label={title}
                              className="vt-btn vt-btn-pink flex-1 min-w-0 py-2 px-2 font-bold justify-center items-center gap-1.5 cursor-pointer text-white shadow-xs hover:brightness-110 disabled:opacity-50 min-h-[44px] sm:min-h-0"
                              title={language === "en" ? "Express Checkout (Instant Buy)" : "Beli Langsung (Checkout Cepat)"}
                            >
                              <Zap className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">{language === "en" ? "BUY NOW" : "BELI LANGSUNG"}</span>
                            </button>

                            {/* Tombol Tambah ke Keranjang */}
                            {enableStoreCart && (
                              <button
                                type="button"
                                disabled={isOutOfStock}
                                onClick={() => handleAddToCart(product)}
                                aria-label={language === "en" ? `Add ${product.title} to shopping cart` : `Tambah ${product.title} ke keranjang belanja`}
                                className={`vt-btn min-h-[44px] min-w-[44px] px-2.5 py-2 font-bold justify-center items-center gap-1 cursor-pointer transition-colors shrink-0 ${isAdded
                                  ? "bg-emerald-700 text-white font-extrabold"
                                  : "vt-btn-chrome text-foreground hover:bg-muted"
                                  }`}
                                title={language === "en" ? "Add to Shopping Cart" : "Tambah ke Keranjang Belanja"}
                              >
                                {isAdded ? (
                                  <Check className="h-3.5 w-3.5" />
                                ) : (
                                  <ShoppingCart className="h-3.5 w-3.5" />
                                )}
                              </button>
                            )}

                            {/* Ikon Tanya WA Cepat */}
                            {(product.customWhatsapp || profile?.phone) && (
                              <a
                                href={buildSingleProductWhatsAppUrl(product.customWhatsapp || profile?.phone || '', product, language === "en" ? "en" : "id")}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={language === "en" ? `Ask about ${product.title} on WhatsApp` : `Tanya tentang ${product.title} via WhatsApp`}
                                className="vt-btn vt-btn-chrome px-2.5 py-2 text-xs font-bold text-foreground justify-center items-center gap-1 group cursor-pointer shrink-0 min-h-[44px] sm:min-h-0"
                                title={language === "en" ? "Ask questions on WhatsApp" : "Tanya via WhatsApp"}
                              >
                                <MessageCircle className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400 group-hover:scale-110 transition-transform" />
                              </a>
                            )}
                          </>
                        )}
                      </div>

                      {/* Detail Link */}
                      <div className="flex items-center">
                        <Link
                          href={productUrl}
                          aria-label={`${language === "en" ? "View full details for" : "Lihat spesifikasi & detail"} ${title}`} data-analytics-event="open_click" data-analytics-section="toko" data-analytics-item={product.slug || undefined} data-analytics-label={title}
                          className="w-full vt-btn vt-btn-chrome py-1.5 px-3 text-xs font-bold text-[var(--vt-ink)] justify-between items-center group flex min-h-[44px] sm:min-h-0"
                        >
                          <span>{language === "en" ? "Details" : "Detail"}</span>
                          <ArrowUpRight className="h-3 w-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </Link>
                      </div>
                    </div>
                  </OSWindow>
                </div>
              );
            })}
          </div>
        )}

        {/* Load More & Catalog Navigation */}
        {filteredProducts.length > 0 && (
          <div className={`${compact ? "mt-4 sm:mt-6" : "mt-8"} pt-4 border-t-2 border-[var(--vt-edge-hi-2)] flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs`}>
            <span className="text-[var(--vt-ink)] font-medium text-xs">
              {language === "en"
                ? `Showing ${displayedProducts.length} of ${filteredProducts.length} products`
                : `Menampilkan ${displayedProducts.length} dari ${filteredProducts.length} produk`}
            </span>

            <div className="flex items-center gap-3 flex-wrap justify-center sm:justify-end">
              {filteredProducts.length > visibleCount && (
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 6)}
                  className="vt-btn vt-btn-chrome px-3.5 py-1.5 text-xs font-bold text-foreground flex items-center gap-1.5 cursor-pointer hover:border-[var(--vt-pink)] shadow-xs min-h-[44px] sm:min-h-0"
                >
                  <span className="text-[#a4135c] dark:text-[var(--vt-pink)] font-extrabold">+</span>
                  <span>
                    {language === "en"
                      ? `Load ${Math.min(6, filteredProducts.length - visibleCount)} More (${filteredProducts.length - visibleCount} remaining)`
                      : `Muat ${Math.min(6, filteredProducts.length - visibleCount)} Produk Lagi (Sisa ${filteredProducts.length - visibleCount})`}
                  </span>
                </button>
              )}

              <Link
                href="/toko"
                className="vt-btn vt-btn-pink px-4 py-1.5 text-xs font-bold font-mono inline-flex items-center gap-1.5 shadow-sm hover:scale-[1.02] transition-transform min-h-[44px] sm:min-h-0"
              >
                <span>{language === "en" ? "Visit Full Digital Store" : "Kunjungi Katalog Toko Lengkap"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Order Tracker Modal */}
      <OrderTrackerModal
        isOpen={showTrackerModal}
        onClose={() => setShowTrackerModal(false)}
        language={language}
      />
    </section>
  );
}
