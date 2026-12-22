"use client";

import { useRef, useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  ArrowUpRight,
  Check,
  Copy,
  Globe,
  Layers,
  LayoutGrid,
  List as ListIcon,
  Monitor,
  Package,
  Search,
  ShoppingCart,
  Zap,
} from "lucide-react";
import { useDocumentTitle, useTranslation } from "@/lib/i18n";
import { toast } from "sonner";
import { ProductData, ProfileData } from "@/lib/dummy-data";
import { getProductSlug } from "@/lib/product-link";
import { useFeature } from "@/lib/features-context";
import { OSWindow } from "@/components/public/os/os-window";
import { ShareButton } from "@/components/public/share-button";
import { OrderTrackerModal } from "@/components/public/order-tracker-modal";
import { useCart } from "@/lib/cart-context";
import { getStoreConfig, type StoreConfig } from "@/lib/order-actions";
import { PriceStack } from "@/components/public/price-stack";
import { priceLabelFor } from "@/lib/price-label";
import { isPublished } from "@/lib/public-catalog";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ProductsCatalogContentProps {
  products: ProductData[];
  profile?: ProfileData;
}

export function ProductsCatalogContent({ products: propProducts, profile }: ProductsCatalogContentProps) {
  const { t, language } = useTranslation();
  useDocumentTitle("Katalog Produk & Source Code: Toko", "Product & Source Code Catalog: Store");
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

  const enableStoreCartFlag = useFeature("enable_store_cart");
  const enableStoreCart = enableStoreCartFlag && (propProducts || []).some((p) => p.purchaseType !== "affiliate" && p.purchaseType !== "external" && p.purchaseType !== "referral");
  const isEn = language === "en";
  const containerRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const pageAddress = "https://sigitadi.id/toko";

  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<"default" | "price_asc" | "price_desc">("default");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // State untuk modal Lacak_Pesanan.exe
  const [showTrackerModal, setShowTrackerModal] = useState(false);

  const handleCopyAddress = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(pageAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success(isEn ? "URL address copied to clipboard!" : "Alamat URL berhasil disalin!");
    }
  };

  const allProducts = useMemo(() => {
    return (propProducts && Array.isArray(propProducts) ? propProducts : []).filter(isPublished);
  }, [propProducts]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    allProducts.forEach((p) => {
      if (p.category && p.category.trim()) {
        set.add(p.category.trim());
      }
    });
    return Array.from(set);
  }, [allProducts]);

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

  useGSAP(
    () => {
      if (viewMode === "grid") {
        gsap.from(".catalog-product-card", {
          y: 35,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "all",
        });
      }
    },
    { scope: containerRef, dependencies: [selectedCategory, sortBy, viewMode] }
  );

  const handleAddToCart = (product: ProductData) => {
    if (!addItem(product, 1)) return;
    setJustAddedId(product.id);
    setTimeout(() => setJustAddedId(null), 1800);
  };

  return (
    <div ref={containerRef} className="py-4 sm:py-8 md:py-14 relative overflow-hidden h-full w-full overflow-y-auto vt-scrollbar vt-crt-on">
      <div className="max-w-6xl mx-auto px-2 sm:px-6 space-y-6">
        <OSWindow
          id="products-catalog"
          title="SigitOS_Explorer :: https://sigitadi.id/toko"
          icon={<Package className="h-4 w-4 text-[#ffd400]" />}
          statusText={`Total records: ${allProducts.length} digital products | Status: MOUNTED // READY`}
        >
          {/* Explorer Navigation Bar - Single Row Compact */}
          <div className="mb-6 p-2 rounded bg-muted/40 border border-border flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 text-xs font-mono">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <Link
                href="/"
                className="vt-btn vt-btn-chrome px-2 sm:px-3 py-1 min-h-[44px] sm:min-h-[32px] text-xs font-bold text-foreground inline-flex items-center items-center gap-1 shrink-0"
              >
                <Monitor className="h-3.5 w-3.5 text-primary" />
                <span className="hidden md:inline">{isEn ? "Back to Desktop OS" : "Kembali ke Desktop OS"}</span>
                <span className="hidden sm:inline md:hidden">{isEn ? "Desktop" : "Desktop"}</span>
                <span className="sm:hidden">Desktop</span>
              </Link>
              <div className="hidden lg:flex items-center gap-2 min-w-0 max-w-xs">
                <span className="text-[var(--vt-ink)] font-bold">{isEn ? "ADDRESS:" : "ALAMAT:"}</span>
                <div
                  onClick={handleCopyAddress}
                  title={isEn ? "Click to copy address URL" : "Klik untuk menyalin alamat URL"}
                  className="px-2 py-1 bg-background border border-border/80 rounded flex items-center gap-1.5 text-primary font-bold cursor-pointer hover:border-primary/50 transition-colors group select-all min-w-0"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleCopyAddress();
                    }
                  }}
                  aria-label={isEn ? "Copy address URL https://sigitadi.id/toko" : "Salin alamat URL https://sigitadi.id/toko"}
                >
                  <Globe className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <span className="truncate">{pageAddress}</span>
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0 ml-1" />
                  ) : (
                    <Copy className="h-3 w-3 text-muted-foreground group-hover:text-primary shrink-0 ml-1 transition-colors" />
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <ShareButton
                title={isEn ? `Sigit Adi Digital Store - ${profile?.name || "Sigit Adi Irianto"}` : `Toko Digital & Tools Developer - ${profile?.name || "Sigit Adi Irianto"}`}
                url="/toko"
                summary={
                  isEn
                    ? "Browse high-quality digital products, Next.js boilerplates, ready-to-use source code, SaaS templates, and developer tools curated by Sigit Adi Irianto."
                    : "Dapatkan produk digital berkualitas, boilerplates Next.js, source code siap pakai, template SaaS, dan tools developer praktis untuk mempercepat pengembangan aplikasi."
                }
                badge={isEn ? "STORE" : "TOKO"}
                thumbnailUrl="/toko/opengraph-image"
                buttonText={isEn ? "Share" : "Bagikan"}
                className="vt-btn vt-btn-chrome text-xs font-mono font-bold px-2 sm:px-3 py-1 min-h-[44px] sm:min-h-[32px] inline-flex items-center"
              />

              <button
                type="button"
                onClick={() => setShowTrackerModal(true)}
                className="vt-btn vt-btn-chrome px-2 sm:px-2.5 py-1 min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-0 justify-center text-xs font-mono font-bold flex items-center gap-1 cursor-pointer shadow-sm hover:border-[var(--vt-cyan)]"
                title={isEn ? "Track order status by invoice" : "Lacak status pesanan invoice"}
              >
                <Search className="h-3.5 w-3.5 text-[var(--vt-cyan)]" />
                <span className="hidden md:inline">{isEn ? "Track Order" : "Lacak Pesanan"}</span>
                <span className="hidden sm:inline md:hidden">{isEn ? "Track" : "Lacak"}</span>
              </button>

              {enableStoreCart && !storeConfig?.whatsappOnlyMode && (
                <button
                  type="button"
                  onClick={() => setIsOpen(true)}
                  className={`group vt-btn vt-btn-pink px-2 sm:px-3 py-1 min-h-[44px] sm:min-h-[32px] text-xs font-mono font-bold flex items-center gap-1 cursor-pointer shadow-md ${totalCount > 0 ? "animate-pulse ring-2 ring-primary" : ""
                    }`}
                  title={isEn ? "Open Shopping Cart" : "Buka Keranjang Belanja"}
                >
                  <ShoppingCart className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{isEn ? "Cart" : "Keranjang"}</span>
                  <span className="px-1.5 py-0.2 rounded-xs bg-white text-black font-extrabold text-[10px]">
                    {totalCount}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Header Banner */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-2 font-pixel text-xs text-[#7a5f00] dark:text-[#ffd400]">
              <span className="h-2 w-2 rounded-full bg-[#ffd400] animate-pulse" />
              <span>{t.products_badge}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-display tracking-tight text-[var(--vt-ink)]">
              {t.products_title}
            </h1>
            <p className="text-xs sm:text-sm font-mono text-[var(--vt-ink)] font-medium mt-1 max-w-2xl">
              {t.products_subtitle}
            </p>
          </div>

          {/* Search, Filter & Sort Toolbar */}
          <div className="p-3 bg-[var(--vt-card)] vt-card-inset rounded-xs border border-[var(--vt-edge-lo-2)] space-y-3 font-mono text-xs mb-6">
            <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
              {/* Search Input */}
              <div className="relative flex-1">
                <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isEn ? "Search..." : "Cari..."}
                  className="w-full pl-8 pr-3 py-2.5 sm:py-1.5 min-h-[44px] sm:min-h-0 bg-[var(--vt-paper)] border border-[var(--vt-edge-lo-2)] rounded-xs text-base sm:text-xs outline-none focus:border-primary"
                />
              </div>

              {/* Sort Select & View Toggle */}
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                <div className="flex items-center gap-1.5">
                  <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
                  <select
                    value={sortBy}
                    aria-label={isEn ? "Sort products" : "Urutkan produk"}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="bg-[var(--vt-paper)] border border-[var(--vt-edge-lo-2)] rounded-xs px-2.5 py-2.5 sm:py-1.5 min-h-[44px] sm:min-h-0 max-w-[46vw] sm:max-w-none text-base sm:text-xs outline-none font-bold text-[var(--vt-ink)] cursor-pointer"
                  >
                    <option value="default">{isEn ? "Latest" : "Terbaru"}</option>
                    <option value="price_asc">{isEn ? "Lowest" : "Termurah"}</option>
                    <option value="price_desc">{isEn ? "Highest" : "Tertinggi"}</option>
                  </select>
                </div>

                <div className="flex items-center border border-[var(--vt-edge-lo-2)] bg-[var(--vt-paper)] p-0.5 rounded-xs">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={`p-2.5 sm:p-1.5 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 flex items-center justify-center transition-colors cursor-pointer rounded-2xs ${viewMode === "grid"
                      ? "bg-primary text-primary-foreground font-bold"
                      : "text-muted-foreground hover:text-foreground"
                      }`}
                    title={isEn ? "Grid View" : "Tampilan Grid Visual"}
                    aria-label="Grid View"
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    className={`p-2.5 sm:p-1.5 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 flex items-center justify-center transition-colors cursor-pointer rounded-2xs ${viewMode === "list"
                      ? "bg-primary text-primary-foreground font-bold"
                      : "text-muted-foreground hover:text-foreground"
                      }`}
                    title={isEn ? "Compact Explorer List View" : "Tampilan Berkas Padat (Explorer)"}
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
                onClick={() => setSelectedCategory("all")}
                className={`px-2.5 py-2 sm:py-1 min-h-[44px] sm:min-h-0 text-[11px] font-bold rounded-xs cursor-pointer transition-colors shrink-0 ${selectedCategory === "all"
                  ? "bg-primary text-primary-foreground font-extrabold shadow-xs"
                  : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground border border-border/60"
                  }`}
              >
                {isEn ? "All" : "Semua"}
              </button>

              {categories.map((cat) => {
                const catLower = cat.toLowerCase();
                const conciseLabel =
                  catLower.includes("source code") || catLower.includes("template")
                    ? "Code"
                    : catLower.includes("akun") || catLower.includes("langganan") || catLower.includes("subscription")
                      ? isEn
                        ? "Services"
                        : "Layanan"
                      : catLower.includes("tool") || catLower.includes("otomasi")
                        ? "Tools"
                        : cat;

                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2.5 py-2 sm:py-1 min-h-[44px] sm:min-h-0 text-[11px] font-bold rounded-xs cursor-pointer transition-colors shrink-0 ${selectedCategory.toLowerCase() === cat.toLowerCase()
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

          {/* Products Content: Empty vs List vs Grid */}
          {filteredProducts.length === 0 ? (
            <div className="py-16 text-center space-y-3 font-mono bg-[var(--vt-card)] vt-card-inset rounded-xs border border-dashed border-border p-6">
              <Package className="h-10 w-10 mx-auto text-muted-foreground" />
              <p className="text-sm font-bold text-[var(--vt-ink)]">
                {allProducts.length === 0
                  ? t.products_empty
                  : isEn
                    ? "No products matched your filter."
                    : "Tidak ada produk yang cocok dengan pencarian."}
              </p>
              <p className="text-xs text-muted-foreground">
                {isEn ? "Try another keyword or select All Products." : "Coba kata kunci lain atau pilih Semua Produk."}
              </p>
            </div>
          ) : viewMode === "list" ? (
            /* =======================================================
               COMPACT EXPLORER LIST VIEW
               ======================================================= */
            <div className="overflow-x-auto border border-border rounded-xs bg-[var(--vt-paper)] shadow-inner">
              <table className="w-full min-w-[540px] text-left font-mono text-xs border-collapse">
                <thead>
                  <tr className="bg-[var(--vt-chrome)] border-b-2 border-[var(--vt-edge-lo-2)] text-[10px] text-[var(--vt-ink-mute)] uppercase tracking-wider">
                    <th className="py-2.5 px-3 font-bold">{isEn ? "Product / Item" : "Produk / Item"}</th>
                    <th className="py-2.5 px-3 font-bold hidden sm:table-cell">{isEn ? "Category" : "Kategori"}</th>
                    <th className="py-2.5 px-3 font-bold">{isEn ? "Price" : "Harga"}</th>
                    <th className="py-2.5 px-3 font-bold hidden md:table-cell">Status</th>
                    <th className="py-2.5 px-3 font-bold text-right">{isEn ? "Action" : "Aksi"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--vt-edge-hi-2)] text-[var(--vt-ink)]">
                  {filteredProducts.map((product) => {
                    const title = isEn && product.titleEn ? product.titleEn : product.title;
                    const productUrl = `/toko/${getProductSlug(product)}`;
                    const isOutOfStock = product.stock === 0;

                    return (
                      <tr key={product.id} className="hover:bg-[var(--vt-chrome)] transition-colors group">
                        <td className="py-2.5 px-3">
                          <Link href={productUrl} className="flex items-center gap-2.5 group-hover:text-primary transition-colors">
                            {product.thumbnailUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={product.thumbnailUrl}
                                alt={title}
                                className="h-8 w-8 rounded-xs object-cover border border-border shrink-0 bg-muted"
                              />
                            ) : (
                              <Package className="h-5 w-5 text-[#7a5f00] dark:text-[#ffd400] shrink-0" />
                            )}
                            <div className="min-w-0">
                              <span className="font-bold font-heading line-clamp-2 text-xs sm:text-sm break-words">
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
                          <PriceStack label={priceLabelFor(product, isEn, isEn ? "Free / Consult" : "Gratis / Diskusi")} periodClassName="text-[11px] font-medium leading-tight text-[var(--vt-ink)]" reservePeriodLine />
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-[10px] hidden md:table-cell">
                          {isOutOfStock ? (
                            <span className="text-red-700 dark:text-red-400 font-bold">{isEn ? "Out of Stock" : "Habis"}</span>
                          ) : (
                            <span className="text-emerald-800 dark:text-emerald-300 font-bold">{isEn ? "Available" : "Tersedia"}</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {enableStoreCart && !storeConfig?.whatsappOnlyMode && product.purchaseType !== "affiliate" && product.purchaseType !== "external" && product.purchaseType !== "referral" && (
                              <button
                                type="button"
                                onClick={() => handleAddToCart(product)}
                                disabled={isOutOfStock}
                                className="vt-btn vt-btn-chrome min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] px-2 py-1 text-[11px] font-bold cursor-pointer disabled:opacity-40 inline-flex items-center justify-center"
                                title={
                                  justAddedId === product.id
                                    ? isEn
                                      ? "Added"
                                      : "Ditambahkan"
                                    : isEn
                                      ? "Add to Cart"
                                      : "Tambah ke Keranjang"
                                }
                              >
                                {justAddedId === product.id ? (
                                  <Check className="h-3 w-3 text-emerald-500" />
                                ) : (
                                  <ShoppingCart className="h-3 w-3" />
                                )}
                              </button>
                            )}
                            {product.ctaUrl && (product.purchaseType === "affiliate" || product.purchaseType === "external" || product.purchaseType === "referral") ? (
                              <a href={product.ctaUrl} target="_blank" rel="noopener noreferrer nofollow sponsored" aria-label={`${isEn ? "Buy" : "Beli"} ${title}`} data-analytics-event="buy_click" data-analytics-section="toko" data-analytics-item={product.slug || undefined} data-analytics-label={title} className="vt-btn vt-btn-pink min-h-[44px] sm:min-h-[36px] px-2.5 py-1 text-[11px] font-bold cursor-pointer inline-flex items-center text-white">
                                <span className="whitespace-nowrap">{isEn ? "Buy" : "Beli"}</span>
                              </a>
                            ) : (
                              <button type="button" onClick={() => buyNow(product)} disabled={isOutOfStock} aria-label={`${isEn ? "Buy" : "Beli"} ${title}`} data-analytics-event="buy_click" data-analytics-section="toko" data-analytics-item={product.slug || undefined} data-analytics-label={title} className="vt-btn vt-btn-pink min-h-[44px] sm:min-h-[36px] px-2.5 py-1 text-[11px] font-bold cursor-pointer disabled:opacity-40 inline-flex items-center">
                                <span>{isEn ? "Buy" : "Beli"}</span>
                              </button>
                            )}
                            <Link href={productUrl} aria-label={`${isEn ? "View details for" : "Lihat detail"} ${title}`} data-analytics-event="open_click" data-analytics-section="toko" data-analytics-item={product.slug || undefined} data-analytics-label={title} className="vt-btn vt-btn-chrome min-h-[44px] sm:min-h-[36px] px-2.5 py-1 text-[11px] font-bold inline-flex items-center justify-center gap-1 text-[var(--vt-ink)]">
                              <span>{isEn ? "Details" : "Detail"}</span><ArrowUpRight className="h-3 w-3" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            /* =======================================================
               GRID VIEW
               ======================================================= */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {filteredProducts.map((product, index) => {
                const title = isEn && product.titleEn ? product.titleEn : product.title;
                const description = isEn && product.descriptionEn ? product.descriptionEn : product.description;
                const productUrl = `/toko/${getProductSlug(product)}`;
                const isOutOfStock = product.stock === 0;

                return (
                  <div key={product.id} className="catalog-product-card flex flex-col h-full">
                    <OSWindow
                      title={`Product_Disk_0${index + 1}.zip`}
                      icon={<Package className="h-3 w-3 text-[#ffd400]" />}
                      statusText={
                        product.category
                          ? `Cat: ${product.category} // Ready`
                          : `Release: Ready // Instant Delivery`
                      }
                      className="h-full flex-1 shadow-sm hover:border-primary/50 transition-colors"
                      bodyClassName="flex flex-col justify-between h-full space-y-4 p-3 sm:p-4"
                    >
                      <div className="space-y-3">
                        {/* Thumbnail */}
                        {product.thumbnailUrl && (
                          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xs border border-border bg-black/40">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={product.thumbnailUrl}
                              alt={title}
                              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                            />
                            {product.badge && (
                              <span className="absolute bottom-2 left-2 right-2 sm:right-auto sm:max-w-[85%] bg-[#ffd400] text-black text-[11px] leading-snug font-heading font-semibold px-2 py-1 border border-black shadow">
                                {isEn && product.badgeEn ? product.badgeEn : product.badge}
                              </span>
                            )}
                          </div>
                        )}

                        <div>
                          <Link href={productUrl} className="group block">
                            <h2 className="font-bold text-base sm:text-lg font-heading text-[var(--vt-ink)] group-hover:text-primary transition-colors line-clamp-2 mb-1">
                              {title}
                            </h2>
                          </Link>
                          <p className="text-sm font-mono font-medium text-[var(--vt-ink)] line-clamp-3 leading-relaxed">
                            {description}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3 pt-2 border-t border-border/80">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-base font-bold font-heading text-primary">
                            <PriceStack label={priceLabelFor(product, isEn, isEn ? "Free / Consult" : "Gratis / Diskusi")} periodClassName="text-[11px] font-medium leading-tight text-[var(--vt-ink)]" reservePeriodLine />
                          </span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-2xs border ${isOutOfStock
                            ? "text-red-700 dark:text-red-300 border-red-500/40 bg-red-500/10"
                            : "text-emerald-800 dark:text-emerald-300 border-emerald-500/40 bg-emerald-500/10"
                            }`}>
                            {isOutOfStock ? (isEn ? "Out of Stock" : "Habis") : (isEn ? "Available" : "Tersedia")}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                          {product.ctaUrl && (product.purchaseType === "affiliate" || product.purchaseType === "external" || product.purchaseType === "referral") ? (
                            <a href={product.ctaUrl} target="_blank" rel="noopener noreferrer nofollow sponsored" aria-label={`${isEn ? "Buy" : "Beli"} ${title}`} data-analytics-event="buy_click" data-analytics-section="toko" data-analytics-item={product.slug || undefined} data-analytics-label={title} className="flex-1 min-w-0 vt-btn vt-btn-pink py-2 min-h-[44px] sm:min-h-0 px-2 text-[11px] sm:text-xs font-bold text-white justify-center items-center gap-1.5 cursor-pointer inline-flex whitespace-nowrap">
                              <Zap className="h-3.5 w-3.5 shrink-0" />
                              <span className="whitespace-nowrap">{isEn ? "Buy" : "Beli"}</span>
                            </a>
                          ) : (
                            <button type="button" onClick={() => buyNow(product)} disabled={isOutOfStock} aria-label={`${isEn ? "Buy" : "Beli"} ${title}`} data-analytics-event="buy_click" data-analytics-section="toko" data-analytics-item={product.slug || undefined} data-analytics-label={title} className="flex-1 min-w-0 vt-btn vt-btn-pink py-2 min-h-[44px] sm:min-h-0 px-2 text-[11px] sm:text-xs font-bold text-white justify-center items-center gap-1.5 cursor-pointer disabled:opacity-40 whitespace-nowrap">
                              <Zap className="h-3.5 w-3.5 shrink-0" />
                              <span className="whitespace-nowrap">{isEn ? "Buy" : "Beli"}</span>
                            </button>
                          )}
                          {enableStoreCart && product.purchaseType !== "affiliate" && product.purchaseType !== "external" && product.purchaseType !== "referral" && (
                            <button
                              type="button"
                              onClick={() => handleAddToCart(product)}
                              disabled={isOutOfStock}
                              className="vt-btn vt-btn-chrome p-2 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 text-xs font-bold inline-flex items-center justify-center cursor-pointer disabled:opacity-40 shrink-0"
                              title={justAddedId === product.id ? (isEn ? "Added!" : "Ditambahkan!") : (isEn ? "Add to Cart" : "Tambah ke Keranjang")}
                            >
                              {justAddedId === product.id ? (
                                <Check className="h-4 w-4 text-emerald-500" />
                              ) : (
                                <ShoppingCart className="h-4 w-4" />
                              )}
                            </button>
                          )}
                          <Link href={productUrl} aria-label={`${isEn ? "View details for" : "Lihat detail"} ${title}`} data-analytics-event="open_click" data-analytics-section="toko" data-analytics-item={product.slug || undefined} data-analytics-label={title} className="vt-btn vt-btn-chrome px-2 py-2 min-h-[44px] sm:min-h-0 text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1 shrink-0 text-[var(--vt-ink)] whitespace-nowrap">
                            <span>{isEn ? "Details" : "Detail"}</span><ArrowUpRight className="h-4 w-4" />
                          </Link>
                        </div>
                      </div>
                    </OSWindow>
                  </div>
                );
              })}
            </div>
          )}
        </OSWindow>
      </div>

      {/* Order Tracker Modal */}
      <OrderTrackerModal
        isOpen={showTrackerModal}
        onClose={() => setShowTrackerModal(false)}
        language={language}
      />
    </div>
  );
}
