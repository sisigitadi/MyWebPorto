"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ExternalLink,
  Package,
  ShoppingCart,
  MessageCircle,
  Sparkles,
  Tag,
  Check,
  Plus,
  Minus,
  ShieldCheck,
  Share2,
  Copy,
  Briefcase,
  Zap,
} from "lucide-react";
import type { ProductData, ProfileData } from "@/lib/dummy-data";
import { useDocumentTitle, useTranslation } from "@/lib/i18n";
import { useFeature } from "@/lib/features-context";
import { Button } from "@/components/ui/button";
import { OSWindow } from "@/components/public/os/os-window";
import { useCart, buildSingleProductWhatsAppUrl } from "@/lib/cart-context";
import { buildAgencyHubBriefWhatsAppUrl } from "@/lib/whatsapp-order";
import { storeName, platformLabelFromUrl } from "@/lib/store";
import { getProductSlug } from "@/lib/product-link";
import { ProductShareModal } from "@/components/public/product-share-modal";
import { PriceStack } from "@/components/public/price-stack";
import { DetailBackNav } from "@/components/public/detail-back-nav";
import { getStoreConfig, StoreConfig } from "@/lib/order-actions";
import { toast } from "sonner";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

interface ProductDetailContentProps {
  product: ProductData;
  profile?: ProfileData;
  relatedProducts?: ProductData[];
}

export function ProductDetailContent({
  product,
  profile,
  relatedProducts = [],
}: ProductDetailContentProps) {
  const { language } = useTranslation();
  const { addItem, buyNow, totalCount, setIsOpen } = useCart();

  const enableStoreCartFlag = useFeature("enable_store_cart");
  const isAffiliateLike = product.purchaseType === "affiliate" || product.purchaseType === "external" || product.purchaseType === "referral";
  const enableStoreCart = enableStoreCartFlag && !isAffiliateLike;

  const containerRef = useRef<HTMLDivElement>(null);

  const isEn = language === "en";
  const title = isEn && product.titleEn ? product.titleEn : product.title;
  const description = isEn && product.descriptionEn ? product.descriptionEn : product.description;
  const seo = product.seoContent;
  useDocumentTitle(seo?.metaTitle || product.title, seo?.headlineEn || product.titleEn);
  const headline = seo ? (isEn ? seo.headlineEn : seo.headline) : title;
  const imageAlt = seo ? (isEn ? seo.imageAltEn : seo.imageAlt) : `${title} — ${product.category || "produk digital"}`;

  // Multi-image gallery state
  const allImages = [product.thumbnailUrl, ...(product.gallery || [])].filter(Boolean);
  const [activeImage, setActiveImage] = useState(allImages[0] || product.thumbnailUrl);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [copiedCoupon, setCopiedCoupon] = useState(false);
  const [adminPhone, setAdminPhone] = useState(product.customWhatsapp || profile?.phone || "");
  const [storeConfig, setStoreConfig] = useState<StoreConfig | null>(null);

  useEffect(() => {
    if (isAffiliateLike) setIsOpen(false);
  }, [isAffiliateLike, setIsOpen]);

  useEffect(() => {
    getStoreConfig()
      .then((cfg) => {
        if (cfg) {
          setStoreConfig(cfg);
          if (cfg.adminWhatsapp) {
            setAdminPhone(cfg.adminWhatsapp);
          }
        }
      })
      .catch(() => { });
  }, []);

  const isOutOfStock = product.stock === 0;
  const maxStock = product.stock ?? 99;

  useGSAP(
    () => {
      gsap.from(".product-detail-panel", {
        opacity: 0,
        y: 18,
        duration: 0.55,
        ease: "power3.out",
        clearProps: "all",
      });
    },
    { scope: containerRef }
  );

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addItem(product, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCoupon(true);
    setTimeout(() => setCopiedCoupon(false), 2000);
    toast.success(isEn ? `Voucher code ${code} copied!` : `Kode kupon ${code} berhasil disalin!`);
  };

  const displayPrice = isEn
    ? product.priceLabelEn || product.priceFormatted || "Custom Quote"
    : product.priceFormatted || "Gratis / Diskusi";

  return (
    <div ref={containerRef} className="min-h-full pt-4 pb-24 sm:py-8 md:py-14 vt-crt-on">
      <div className="max-w-4xl mx-auto px-2 sm:px-6 space-y-6">
        <DetailBackNav
          isEn={isEn}
          backHref="/toko"
          backLabel={isEn ? `Back to ${storeName(isEn)}` : `Kembali ke ${storeName(isEn)}`}
          backLabelMedium={storeName(isEn)}
          backLabelShort={isEn ? "Store" : "Toko"}
          trailing={(
            <>
          {/* Share & Promo Kit Button */}
          <Button
            type="button"
            onClick={() => setShareModalOpen(true)}
            size="sm"
            className="vt-btn vt-btn-chrome min-h-[44px] md:min-h-[36px] px-2 sm:px-3 font-mono text-xs font-bold gap-1 cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5 text-primary" />
            <span className="hidden sm:inline">{isEn ? "Share & Promo" : "Bagikan"}</span>
          </Button>

          {/* Cart Button */}
          {enableStoreCart && !storeConfig?.whatsappOnlyMode && (
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="vt-btn vt-btn-pink min-h-[44px] md:min-h-[36px] px-2.5 sm:px-3 text-xs font-mono font-bold flex items-center gap-1 cursor-pointer shadow-sm"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              <span className="hidden xs:inline">{isEn ? "Cart" : "Keranjang"}</span>
              <span className="px-1.5 py-0.2 rounded-xs bg-white text-black font-extrabold text-[10px]">
                {totalCount}
              </span>
            </button>
          )}
            </>
          )}
        />

        <OSWindow
          className="product-detail-panel"
          title={`${title}.zip`}
          icon={<Package className="h-3.5 w-3.5 text-[#ffd400]" />}
          statusText={`Product_Details // ${product.category || "Digital Product"} // Ready`}
          bodyClassName="p-3 sm:p-6 space-y-6 font-mono text-xs"
        >
          <div className="grid gap-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:items-start">
            {/* Gallery Section */}
            <div className="space-y-2.5">
              <div className="relative overflow-hidden rounded-xs vt-card-inset bg-muted aspect-[16/10] border border-border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={activeImage} alt={imageAlt} className="h-full w-full object-cover" />

                {/* Badge if present */}
                {product.badge && (
                  <div className="absolute bottom-2 left-2 right-2 sm:right-auto sm:max-w-[85%] px-2.5 py-1 bg-amber-500 text-black text-xs leading-snug font-heading font-semibold shadow-md flex items-start gap-1 rounded-xs">
                    <Sparkles className="h-3 w-3 shrink-0" />
                    <span className="min-w-0">{isEn && product.badgeEn ? product.badgeEn : product.badge}</span>
                  </div>
                )}

                {/* Price Display */}
                <div className="absolute top-2 right-2 max-w-[55%] flex flex-wrap justify-end items-center gap-1.5">
                  {product.comparePriceLabel && (
                    <span className="vt-btn vt-btn-chrome px-2 py-1 text-[11px] font-heading font-semibold line-through shadow-sm min-h-[44px] sm:min-h-[32px]">
                      {product.comparePriceLabel}
                    </span>
                  )}
                  <div className="vt-btn vt-btn-pink px-3 py-1 text-sm font-heading font-bold shadow-md min-h-[44px]">
                    <PriceStack label={displayPrice} align="right" periodClassName="text-[11px] font-medium leading-tight text-white/95" />
                  </div>
                </div>
              </div>

              {/* Gallery Thumbnails */}
              {allImages.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1 vt-scrollbar">
                  {allImages.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImage(img)}
                      className={`h-14 w-14 rounded-xs overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${activeImage === img ? "border-primary scale-105" : "border-border opacity-70 hover:opacity-100"
                        }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img} alt={`${title} gambar ${idx + 1}`} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Meta & Actions */}
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-pixel text-[10px] text-[var(--vt-blue)] flex items-center gap-1">
                    <Tag className="h-3 w-3" />
                    <span>{product.category || (isEn ? "DIGITAL PRODUCT" : "PRODUK DIGITAL")}</span>
                  </span>
                  {product.stock !== null && product.stock !== undefined && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-xs ${isOutOfStock
                        ? "bg-red-500/20 text-red-700 dark:text-red-300 border border-red-500/40"
                        : product.stock <= 5
                          ? "bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40"
                          : "bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-500/40"
                        }`}
                    >
                      {isOutOfStock
                        ? (isEn ? "OUT OF STOCK" : "STOK HABIS")
                        : product.stock <= 5
                          ? (isEn ? `ONLY ${product.stock} LEFT` : `SISA ${product.stock} UNIT`)
                          : (isEn ? `IN STOCK (${product.stock})` : `STOK TERSEDIA (${product.stock})`)}
                    </span>
                  )}
                </div>

                <h1 className="mt-2 text-[26px] sm:text-3xl md:text-4xl font-bold font-heading break-words text-[var(--vt-ink)] leading-[1.15]">
                  {headline}
                </h1>
              </div>

              {/* Description Body */}
              <div className="p-3 bg-[var(--vt-card)] vt-card-inset rounded-xs border border-[var(--vt-edge-lo-2)]">
                <p className="text-sm sm:text-base font-mono font-medium leading-relaxed text-[var(--vt-ink)] whitespace-pre-line break-words [overflow-wrap:anywhere]">
                  {description}
                </p>
              </div>

              {/* Referral Coupon Voucher Code (Jika ada) */}
              {product.referralCode && (
                <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-xs flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] text-amber-800 dark:text-amber-300 font-bold block">
                      {isEn ? "PARTNER PROMO CODE:" : "KODE PROMO / REFERRAL MITRA:"}
                    </span>
                    <span className="font-mono font-extrabold text-xs text-foreground tracking-wider">
                      {product.referralCode}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCoupon(product.referralCode!)}
                    className="vt-btn vt-btn-chrome px-2.5 py-1 text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0 min-h-[44px] sm:min-h-[32px]"
                  >
                    {copiedCoupon ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedCoupon ? (isEn ? "Copied!" : "Tersalin!") : isEn ? "Copy Code" : "Salin Kode"}</span>
                  </button>
                </div>
              )}

              {/* Purchase Actions (Dynamic based on purchaseType & storeConfig) */}
              <div className="space-y-2.5 pt-2">
                {/* 1. Tipe Eksternal / Referral / Affiliate: Langsung ke link tujuan */}
                {(product.purchaseType === "referral" || product.purchaseType === "affiliate" || product.purchaseType === "external") ? (
                  <>
                    {product.ctaUrl && (
                      <a
                        href={product.ctaUrl}
                        target="_blank"
                        rel="noopener noreferrer nofollow sponsored"
                        aria-label={`${isEn ? "Buy" : "Beli"} ${title}`} data-analytics-event="buy_click" data-analytics-section="toko" data-analytics-item={product.slug || undefined} data-analytics-label={title}
                        className="vt-btn vt-btn-pink w-full justify-center items-center gap-2 py-3 px-4 text-xs font-bold font-mono text-white hover:brightness-110 cursor-pointer shadow-md flex whitespace-nowrap"
                      >
                        <ExternalLink className="h-4 w-4 shrink-0" />
                        <span>
                          {product.purchaseType === "affiliate"
                            ? isEn ? "BUY" : "BELI"
                            : product.customButtonLabel ||
                            (product.purchaseType === "referral"
                              ? isEn
                                ? "USE REFERRAL LINK"
                                : "GUNAKAN KODE REFERRAL"
                              : isEn
                                  ? "BUY ON " + (platformLabelFromUrl(product.ctaUrl) || "PARTNER STORE")
                                  : "BELI DI " + (platformLabelFromUrl(product.ctaUrl) || "TOKO ONLINE"))}
                        </span>
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    )}
                    <a href="#deskripsi-produk" aria-label={`${isEn ? "View details for" : "Lihat detail"} ${title}`} data-analytics-event="open_click" data-analytics-section="toko" data-analytics-item={product.slug || undefined} data-analytics-label={title} className="vt-btn vt-btn-chrome w-full justify-center items-center gap-2 py-2.5 px-4 text-xs font-bold font-mono text-[var(--vt-ink)] cursor-pointer flex min-h-[44px] sm:min-h-[36px]">
                      <span>{isEn ? "Details" : "Detail"}</span>
                    </a>
                  </>
                ) : product.purchaseType === "freelanceops" ? (
                  /* 2. Tipe Agency Hub (Jasa Proyek; purchaseType legacy: "freelanceops") */
                  <div className="space-y-2">
                    <a
                      href={product.ctaUrl || "https://agency.sigitadi.id/"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="vt-btn vt-btn-pink w-full justify-center items-center gap-2 py-3 px-4 text-xs font-bold font-mono text-white hover:brightness-110 cursor-pointer shadow-md flex"
                    >
                      <Briefcase className="h-4 w-4" />
                      <span>
                        {product.customButtonLabel ||
                          (isEn ? "START PROJECT ON AGENCY HUB" : "MULAI PROYEK DI AGENCY HUB")}
                      </span>
                      <ArrowUpRight className="h-4 w-4" />
                    </a>

                    <a
                      href={buildAgencyHubBriefWhatsAppUrl(adminPhone, product, undefined, isEn ? "en" : "id")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="vt-btn vt-btn-chrome w-full justify-center items-center gap-2 py-2 px-4 text-xs font-bold font-mono text-foreground hover:bg-muted cursor-pointer flex min-h-[44px] sm:min-h-[32px]"
                    >
                      <MessageCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <span>{isEn ? "DISCUSS VIA WHATSAPP" : "KONSULTASI VIA WHATSAPP"}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                ) : product.purchaseType === "whatsapp_custom" ? (
                  /* 3. Pesanan Khusus / Nego / Konsultasi WhatsApp */
                  <div className="space-y-2">
                    {adminPhone && (
                      <a
                        href={buildSingleProductWhatsAppUrl(adminPhone, product, isEn ? "en" : "id")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="vt-btn vt-btn-pink w-full justify-center items-center gap-2 py-3 px-4 text-xs font-bold font-mono text-white hover:brightness-110 cursor-pointer shadow-md flex"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>{product.customButtonLabel || (isEn ? "CUSTOM INQUIRY VIA WHATSAPP" : "KONSULTASI / PESAN KHUSUS")}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                ) : storeConfig?.whatsappOnlyMode ? (
                  /* 4. Global WhatsApp Only Mode */
                  <div className="space-y-2">
                    {adminPhone && (
                      <a
                        href={buildSingleProductWhatsAppUrl(adminPhone, product, isEn ? "en" : "id")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="vt-btn vt-btn-pink w-full justify-center items-center gap-2 py-3 px-4 text-xs font-bold font-mono text-white hover:brightness-110 cursor-pointer shadow-md flex"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>{isEn ? "ORDER VIA WHATSAPP (CHECK STOCK)" : "PESAN VIA WHATSAPP (CEK STOK & NEGO)"}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                ) : (
                  /* 5. Alur Standar Web Toko: Beli Sekarang (Express) + Tambah Keranjang */
                  <>
                    {!isOutOfStock && (
                      <div className="flex items-center justify-between p-2 bg-muted/40 rounded-xs border border-border">
                        <span className="text-xs font-bold">{isEn ? "Quantity:" : "Jumlah Beli:"}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                            disabled={quantity <= 1}
                            aria-label={isEn ? "Decrease quantity" : "Kurangi jumlah"}
                            className="vt-btn vt-btn-chrome min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 sm:h-7 sm:w-7 p-0 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="font-extrabold w-6 text-center text-xs">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                            disabled={quantity >= maxStock}
                            aria-label={isEn ? "Increase quantity" : "Tambah jumlah"}
                            className="vt-btn vt-btn-chrome min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 sm:h-7 sm:w-7 p-0 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Tombol Utama: Beli Langsung (Express Checkout) */}
                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={() => buyNow(product)}
                      className="vt-btn vt-btn-pink w-full justify-center items-center gap-2 py-3 px-4 text-xs font-bold font-mono text-white hover:brightness-110 cursor-pointer shadow-md flex disabled:opacity-50"
                    >
                      <Zap className="h-4 w-4" />
                      <span>{isEn ? "BUY NOW (EXPRESS CHECKOUT)" : "BELI SEKARANG (CHECKOUT CEPAT)"}</span>
                    </button>

                    {/* Tombol Sekunder: Tambah ke Keranjang */}
                    {enableStoreCart && (
                      <button
                        type="button"
                        disabled={isOutOfStock}
                        onClick={handleAddToCart}
                        className={`vt-btn vt-btn-chrome w-full justify-center items-center gap-2 py-2 px-4 text-xs font-bold font-mono transition-all cursor-pointer shadow-xs ${justAdded
                          ? "bg-emerald-700 text-white font-extrabold"
                          : "text-foreground hover:bg-muted"
                          }`}
                      >
                        {justAdded ? (
                          <>
                            <Check className="h-4 w-4 text-white" />
                            <span className="text-white">{isEn ? "ADDED TO CART!" : "BERHASIL DITAMBAHKAN!"}</span>
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="h-4 w-4" />
                            <span>{isEn ? "ADD TO CART" : "TAMBAH KE KERANJANG"}</span>
                          </>
                        )}
                      </button>
                    )}

                    {adminPhone && (
                      <a
                        href={buildSingleProductWhatsAppUrl(adminPhone, product, isEn ? "en" : "id")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="vt-btn vt-btn-chrome w-full justify-center items-center gap-2 py-1.5 px-3 text-[11px] font-bold font-mono text-muted-foreground hover:text-foreground cursor-pointer flex min-h-[44px] sm:min-h-[32px]"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                        <span>{isEn ? "Ask Questions via WhatsApp" : "Tanya via WhatsApp"}</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    )}
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setShareModalOpen(true)}
                  className="vt-btn vt-btn-chrome w-full justify-center items-center gap-2 py-2 px-3 text-xs font-bold font-mono text-[var(--vt-ink)] cursor-pointer flex min-h-[44px] sm:min-h-[32px]"
                >
                  <Share2 className="h-3.5 w-3.5 text-primary" />
                  <span>{isEn ? "Share Product Link & Kit" : "Bagikan Link & Promo Kit"}</span>
                </button>
              </div>

              <div className="border-t border-border/80 pt-3 flex items-center gap-2 text-xs font-medium leading-relaxed text-[var(--vt-ink)]">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>
                  {isEn
                    ? product.purchaseType === "freelanceops"
                      ? "Seamless workspace brief & project milestone tracking."
                      : product.purchaseType === "whatsapp" || !product.purchaseType
                        ? "Safe checkout with QRIS & verified confirmation."
                        : "Secured transaction via official partner platform."
                    : product.purchaseType === "freelanceops"
                      ? "Diskusi brief, milestone, dan negosiasi aman melalui Agency Hub."
                      : product.purchaseType === "whatsapp" || !product.purchaseType
                        ? "Pemesanan aman dengan verifikasi QRIS / Transfer & WhatsApp resmi."
                        : "Transaksi aman melalui platform partner resmi."}
                </span>
              </div>
            </div>
          </div>
        </OSWindow>

        {seo && (
          <article id="deskripsi-produk" className="space-y-6 rounded-xs border border-border bg-[var(--vt-card)] p-4 sm:p-6 text-[var(--vt-ink)] scroll-mt-24">
            <section className="space-y-3">
              <h2 className="font-heading text-xl font-bold">{isEn ? `What ${title} helps with` : `Untuk apa ${title} dipakai`}</h2>
              {(isEn ? seo.introEn : seo.intro).map((para) => <p key={para} className="text-sm leading-relaxed">{para}</p>)}
            </section>
            <section className="space-y-3">
              <h2 className="font-heading text-xl font-bold">{isEn ? "Good fit if you are" : "Cocok untuk"}</h2>
              <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed">{(isEn ? seo.useCasesEn : seo.useCases).map((x) => <li key={x}>{x}</li>)}</ul>
            </section>
            <section className="space-y-3">
              <h2 className="font-heading text-xl font-bold">{isEn ? "What you can prepare" : "Yang bisa disiapkan"}</h2>
              <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed">{(isEn ? seo.featuresEn : seo.features).map((x) => <li key={x}>{x}</li>)}</ul>
            </section>
            <section className="space-y-3">
              <h2 className="font-heading text-xl font-bold">{isEn ? "Honest limitations" : "Batasan yang perlu tahu"}</h2>
              <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed">{(isEn ? seo.limitationsEn : seo.limitations).map((x) => <li key={x}>{x}</li>)}</ul>
            </section>
            <section className="space-y-3">
              <h2 className="font-heading text-xl font-bold">{isEn ? "Frequently asked questions" : "Pertanyaan yang sering muncul"}</h2>
              {(isEn ? seo.faqsEn : seo.faqs).map((f) => (
                <div key={f.q} className="space-y-1">
                  <h3 className="text-sm font-bold">{f.q}</h3>
                  <p className="text-sm leading-relaxed">{f.a}</p>
                </div>
              ))}
            </section>
            <p className="text-sm leading-relaxed">
              {isEn ? "Related reading and services: " : "Bacaan dan layanan terkait: "}
              {seo.internalLinks.map((l, i) => (
                <span key={l.href}>{i > 0 ? " · " : ""}<Link href={l.href} className="font-bold text-[var(--vt-blue)] underline decoration-2 underline-offset-4 hover:brightness-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--vt-cyan)]">{isEn ? l.labelEn : l.label}</Link></span>
              ))}
            </p>
          </article>
        )}

        {/* Related Products from Store (Internal Linking) */}
        {relatedProducts.length > 0 && (
          <div className="pt-2 space-y-3">
            <h2 className="text-sm font-mono font-bold text-[var(--vt-ink)] bg-[var(--vt-card)] border border-border px-3 py-2 flex items-center gap-2">
              <Package className="h-4 w-4 text-[var(--vt-blue)] shrink-0" />
              <span>{isEn ? "Other Digital Products" : "Produk Digital Lainnya"}</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {relatedProducts.slice(0, 3).map((rel) => {
                const relTitle = isEn && rel.titleEn ? rel.titleEn : rel.title;
                const relDesc = isEn && rel.descriptionEn ? rel.descriptionEn : rel.description;
                const relPrice = isEn && rel.priceLabelEn ? rel.priceLabelEn : rel.priceFormatted;
                return (
                  <Link
                    key={rel.id}
                    href={`/toko/${getProductSlug(rel)}`}
                    className="group flex flex-col justify-between p-3 rounded bg-[var(--vt-card)] border-2 border-border hover:border-[var(--vt-blue)] transition-all text-[var(--vt-ink)]"
                  >
                    <div>
                      <span className="text-sm font-heading font-bold text-[var(--vt-blue)] underline decoration-2 underline-offset-4 block">
                        {relTitle}
                      </span>
                      <p className="text-sm font-mono font-medium text-[var(--vt-ink)] line-clamp-3 mt-1.5 leading-relaxed">
                        {relDesc}
                      </p>
                    </div>
                    <div className="pt-2 mt-2 border-t border-border/40 flex items-start justify-between gap-2 text-xs font-heading font-bold">
                      <span className="text-[var(--vt-ink)]">
                        <PriceStack label={relPrice} periodClassName="text-[11px] font-medium leading-tight text-[var(--vt-ink)]" reservePeriodLine />
                      </span>
                      <span className="text-[var(--vt-blue)] font-bold group-hover:translate-x-0.5 transition-transform">→</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Floating Mobile Buy Dock */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--vt-chrome)] border-t-2 border-[var(--vt-edge-hi)] pt-2.5 px-3 pb-[max(0.625rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-2 shadow-[0_-4px_16px_rgba(0,0,0,0.35)]">
        <div className="flex flex-col min-w-0 pr-1">
          <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase truncate">
            {title}
          </span>
          <span className="text-sm font-heading font-bold text-primary">
            <PriceStack label={displayPrice} periodClassName="text-[11px] font-medium leading-tight text-[var(--vt-ink)]" />
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {(product.purchaseType === "referral" ||
            product.purchaseType === "affiliate" ||
            product.purchaseType === "external") &&
            product.ctaUrl ? (
            <a
              href={product.ctaUrl}
              target="_blank"
              rel="noopener noreferrer nofollow sponsored"
              aria-label={`${isEn ? "Buy" : "Beli"} ${title}`} data-analytics-event="buy_click" data-analytics-section="toko" data-analytics-item={product.slug || undefined} data-analytics-label={title}
              className="vt-btn vt-btn-pink min-h-[44px] px-3.5 text-xs font-bold font-mono text-white flex items-center gap-1.5 cursor-pointer shadow-md whitespace-nowrap shrink-0"
            >
              <span className="whitespace-nowrap">
                {product.purchaseType === "affiliate"
                  ? isEn ? "BUY" : "BELI"
                  : product.customButtonLabel ||
                  (product.purchaseType === "referral"
                    ? isEn
                      ? "USE REFERRAL"
                      : "PAKAI REFERRAL"
                    : isEn
                        ? "BUY NOW"
                        : "BELI")}
              </span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : product.purchaseType === "freelanceops" ? (
            <a
              href={product.ctaUrl || "https://agency.sigitadi.id/"}
              target="_blank"
              rel="noopener noreferrer"
              className="vt-btn vt-btn-pink min-h-[44px] px-3.5 text-xs font-bold font-mono text-white flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Briefcase className="h-3.5 w-3.5" />
              <span>{product.customButtonLabel || (isEn ? "START PROJECT" : "MULAI PROYEK")}</span>
            </a>
          ) : product.purchaseType === "whatsapp_custom" || storeConfig?.whatsappOnlyMode ? (
            adminPhone ? (
              <a
                href={buildSingleProductWhatsAppUrl(adminPhone, product, isEn ? "en" : "id")}
                target="_blank"
                rel="noopener noreferrer"
                className="vt-btn vt-btn-pink min-h-[44px] px-3.5 text-xs font-bold font-mono text-white flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>
                  {product.customButtonLabel ||
                    (isEn ? "ORDER VIA WA" : "PESAN VIA WA")}
                </span>
              </a>
            ) : null
          ) : (
            <>
              {enableStoreCart && (
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={handleAddToCart}
                  className={`vt-btn vt-btn-chrome min-h-[44px] min-w-[44px] px-2.5 text-xs font-bold font-mono flex items-center justify-center cursor-pointer shadow-xs ${justAdded ? "bg-emerald-600 text-white" : ""
                    }`}
                  aria-label={isEn ? "Add to cart" : "Tambah ke keranjang"}
                >
                  {justAdded ? <Check className="h-4 w-4 text-white" /> : <ShoppingCart className="h-4 w-4" />}
                </button>
              )}
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => buyNow(product)}
                aria-label={`${isEn ? "Buy" : "Beli"} ${title}`} data-analytics-event="buy_click" data-analytics-section="toko" data-analytics-item={product.slug || undefined} data-analytics-label={title}
                className="vt-btn vt-btn-pink min-h-[44px] px-3.5 text-xs font-bold font-mono text-white flex items-center gap-1.5 cursor-pointer shadow-md disabled:opacity-50"
              >
                <Zap className="h-3.5 w-3.5" />
                <span>{isEn ? "BUY NOW" : "BELI"}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Share & Promo Kit Modal */}
      <ProductShareModal
        product={product}
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        isEn={isEn}
      />
    </div>
  );
}
