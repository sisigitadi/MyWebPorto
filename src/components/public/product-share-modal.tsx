"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import QRCode from "qrcode";
import {
  Share2,
  Copy,
  Check,
  Download,
  QrCode,
  X,
  MessageCircle,
  Send,
  ExternalLink,
  Smartphone,
} from "lucide-react";
import type { ProductData } from "@/lib/dummy-data";
import { getProductSlug } from "@/lib/product-link";
import {
  buildProductPromoShareText,
  buildWhatsAppPromoShareUrl,
  buildTelegramShareUrl,
  buildLinkedInShareUrl,
  buildFacebookShareUrl,
} from "@/lib/whatsapp-order";
import { InstagramIcon } from "@/components/public/social-icons";
import { PriceStack } from "@/components/public/price-stack";
import { priceLabelFor } from "@/lib/price-label";
import { toast } from "sonner";

const emptySubscribe = () => () => { };

interface ProductShareModalProps {
  product: ProductData;
  isOpen: boolean;
  onClose: () => void;
  isEn?: boolean;
}

export function ProductShareModal({ product, isOpen, onClose, isEn = false }: ProductShareModalProps) {
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const hasNativeShare = useSyncExternalStore(
    emptySubscribe,
    () => typeof navigator !== "undefined" && typeof navigator.share === "function",
    () => false
  );
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedBroadcast, setCopiedBroadcast] = useState(false);
  const [customRef, setCustomRef] = useState("");
  const [showQr, setShowQr] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [failedThumb, setFailedThumb] = useState<string | null>(null);
  const baseThumb = product.thumbnailUrl || "/toko/opengraph-image";
  const previewThumb = failedThumb === baseThumb ? "/api/og?section=toko" : baseThumb;

  const slug = getProductSlug(product);
  const origin = typeof window !== "undefined" ? window.location.origin : "https://sigitadi.id";
  const baseUrl = `${origin}/toko/${slug}`;
  const shareUrl = customRef.trim()
    ? `${baseUrl}?ref=${encodeURIComponent(customRef.trim())}`
    : baseUrl;

  useEffect(() => {
    if (!isOpen || !showQr) return;
    let active = true;
    QRCode.toDataURL(shareUrl, { width: 300, margin: 2 })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => { });
    return () => {
      active = false;
    };
  }, [isOpen, showQr, shareUrl]);

  // Body scroll lock
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  const broadcastText = buildProductPromoShareText(product, shareUrl, isEn);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
    toast.success(isEn ? "Product link copied to clipboard!" : "Link produk berhasil disalin!");
  };

  const handleCopyBroadcast = () => {
    navigator.clipboard.writeText(broadcastText);
    setCopiedBroadcast(true);
    setTimeout(() => setCopiedBroadcast(false), 2000);
    toast.success(isEn ? "Broadcast copywriting copied!" : "Teks copywriting promosi berhasil disalin!");
  };

  const handleDownloadQr = async () => {
    try {
      const dataUrl = qrDataUrl || (await QRCode.toDataURL(shareUrl, { width: 300, margin: 2 }));
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `QR-${slug}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success(isEn ? "QR Code downloaded!" : "QR Code berhasil diunduh!");
    } catch {
      toast.error(isEn ? "Failed to generate QR Code." : "Gagal membuat gambar QR Code.");
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: isEn && product.titleEn ? product.titleEn : product.title,
          text: broadcastText,
          url: shareUrl,
        });
        toast.success(isEn ? "Shared successfully!" : "Berhasil dibagikan!");
      } catch {
        // User cancelled
      }
    } else {
      handleCopyLink();
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="relative max-w-lg w-full bg-[var(--vt-paper)] text-[var(--vt-ink)] border-2 border-[var(--vt-edge-lo-2)] rounded-sm p-4 sm:p-5 shadow-2xl space-y-4 font-mono text-xs max-h-[90dvh] overflow-y-auto vt-scrollbar my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header - sticky so close button never scrolls out of view */}
        <div className="sticky top-0 bg-[var(--vt-paper)] z-10 flex items-center justify-between border-b border-border pb-3 -mt-1 pt-1">
          <div className="flex items-center gap-2">
            <Share2 className="h-4 w-4 text-primary" />
            <h2 className="font-heading font-bold text-sm sm:text-base tracking-tight">
              {isEn ? "SHARE & PROMOTION KIT" : "BAGIKAN & SARANA PROMOSI"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-9 w-9 min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] rounded-xs bg-muted/60 flex items-center justify-center hover:bg-muted cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--vt-cyan)]"
            aria-label={isEn ? "Close" : "Tutup"}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Product Social Preview */}
        <div className="rounded-xs overflow-hidden vt-card-inset bg-[var(--vt-card)] border border-[var(--vt-edge-lo-2)]">
          <div className="aspect-[1200/630] w-full overflow-hidden bg-muted/40 border-b border-[var(--vt-edge-lo-2)] relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewThumb}
              alt={product.title}
              className="h-full w-full object-cover block"
              loading="lazy"
              onError={() => {
                if (previewThumb !== "/api/og?section=toko") {
                  setFailedThumb(previewThumb);
                }
              }}
            />
          </div>
          <div className="p-3 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wide truncate">
                {product.category || (isEn ? "DIGITAL PRODUCT" : "PRODUK DIGITAL")}
              </p>
              {product.badge && (
                <span className="text-[11px] leading-snug bg-primary/10 text-primary px-2 py-1 rounded-xs font-heading font-semibold min-w-0">
                  {isEn && product.badgeEn ? product.badgeEn : product.badge}
                </span>
              )}
            </div>
            <p className="font-bold text-xs sm:text-sm text-[var(--vt-ink)] line-clamp-2 leading-snug">
              {isEn && product.titleEn ? product.titleEn : product.title}
            </p>
            <div className="text-sm text-[var(--vt-ink)] font-heading font-bold">
              <PriceStack label={priceLabelFor(product, isEn, isEn ? "Free / Consult" : "Gratis / Diskusi")} periodClassName="text-[11px] font-medium leading-tight text-[var(--vt-ink)]" />
            </div>
          </div>
        </div>

        {/* Link Share with Optional Referral Code */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold">{isEn ? "Clean Share URL:" : "Tautan Promosi Produk:"}</label>
            <span className="text-[10px] text-muted-foreground">
              {isEn ? "Supports ?ref parameter" : "Mendukung parameter mitra"}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="flex-1 min-h-[44px] p-2 bg-[var(--vt-card)] border border-[var(--vt-edge-lo-2)] rounded-xs text-[11px] font-mono select-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--vt-cyan)]"
            />
            <button
              type="button"
              onClick={handleCopyLink}
              className={`vt-btn min-h-[44px] px-3 py-2 text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0 ${copiedLink ? "bg-emerald-600 text-white" : "vt-btn-pink text-white hover:brightness-110"
                }`}
            >
              {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedLink ? (isEn ? "Copied!" : "Tersalin!") : isEn ? "Copy" : "Salin Link"}</span>
            </button>
          </div>

          {/* Input Kode Referral Opsional */}
          <div className="flex items-center gap-2 pt-1">
            <span className="text-[10px] text-muted-foreground shrink-0">{isEn ? "Referral Tag:" : "Kode Mitra:"}</span>
            <input
              type="text"
              value={customRef}
              onChange={(e) => setCustomRef(e.target.value)}
              placeholder={isEn ? "partner_name (optional)" : "nama_mitra (opsional)"}
              className="p-1 px-2 bg-[var(--vt-card)] border border-border rounded-xs text-[10px] font-mono flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--vt-cyan)]"
            />
          </div>
        </div>

        {/* 1-Click Multi-Platform Share Buttons */}
        <div className="space-y-2 pt-2 border-t border-border">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold">
              {isEn ? "Share Directly to Platforms:" : "Bagikan Langsung ke Media Sosial:"}
            </label>
            {hasNativeShare && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="text-[11px] font-bold text-primary hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Smartphone className="h-3 w-3" />
                <span>{isEn ? "Device Share" : "Menu Share HP"}</span>
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <a
              href={buildWhatsAppPromoShareUrl(product, shareUrl, isEn)}
              target="_blank"
              rel="noopener noreferrer"
              className="vt-btn vt-btn-chrome p-2 text-center flex flex-col items-center justify-center gap-1 hover:text-emerald-500 cursor-pointer text-[10px] font-bold min-h-[44px] sm:min-h-[32px]"
            >
              <MessageCircle className="h-4 w-4 text-emerald-500" />
              <span>WhatsApp</span>
            </a>
            <a
              href={buildTelegramShareUrl(shareUrl, broadcastText)}
              target="_blank"
              rel="noopener noreferrer"
              className="vt-btn vt-btn-chrome p-2 text-center flex flex-col items-center justify-center gap-1 hover:text-sky-500 cursor-pointer text-[10px] font-bold min-h-[44px] sm:min-h-[32px]"
            >
              <Send className="h-4 w-4 text-sky-500" />
              <span>Telegram</span>
            </a>
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                navigator.clipboard.writeText(shareUrl);
                toast.success(isEn ? "Link copied! Opening Instagram..." : "Link disalin! Membuka Instagram...");
              }}
              className="vt-btn vt-btn-chrome p-2 text-center flex flex-col items-center justify-center gap-1 hover:text-pink-600 cursor-pointer text-[10px] font-bold min-h-[44px] sm:min-h-[32px]"
            >
              <InstagramIcon className="h-4 w-4 text-pink-600" />
              <span>Instagram</span>
            </a>
            <a
              href={buildLinkedInShareUrl(shareUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="vt-btn vt-btn-chrome p-2 text-center flex flex-col items-center justify-center gap-1 hover:text-blue-600 cursor-pointer text-[10px] font-bold min-h-[44px] sm:min-h-[32px]"
            >
              <ExternalLink className="h-4 w-4 text-blue-600" />
              <span>LinkedIn</span>
            </a>
            <a
              href={buildFacebookShareUrl(shareUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="vt-btn vt-btn-chrome p-2 text-center flex flex-col items-center justify-center gap-1 hover:text-indigo-600 cursor-pointer text-[10px] font-bold min-h-[44px] sm:min-h-[32px]"
            >
              <Share2 className="h-4 w-4 text-indigo-600" />
              <span>Facebook</span>
            </a>
          </div>
        </div>

        {/* Copywriting Generator */}
        <div className="space-y-2 pt-2 border-t border-border">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold">
              {isEn ? "Instant Broadcast Copywriting:" : "Teks Copywriting Siap Broadcast:"}
            </label>
            <button
              type="button"
              onClick={handleCopyBroadcast}
              className="min-h-[44px] px-2 text-xs font-bold text-primary hover:underline flex items-center gap-1 cursor-pointer"
            >
              {copiedBroadcast ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              <span>{copiedBroadcast ? (isEn ? "Copied!" : "Tersalin!") : isEn ? "Copy Text" : "Salin Teks"}</span>
            </button>
          </div>
          <div className="p-2.5 bg-muted/60 rounded-xs border border-border text-[11px] font-mono whitespace-pre-wrap max-h-28 overflow-y-auto vt-scrollbar text-muted-foreground select-all">
            {broadcastText}
          </div>
        </div>

        {/* Instant QR Code Generator */}
        <div className="pt-2 border-t border-border space-y-2">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowQr(!showQr)}
              className="vt-btn vt-btn-chrome px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer min-h-[44px] sm:min-h-[32px]"
            >
              <QrCode className="h-3.5 w-3.5 text-primary" />
              <span>{showQr ? (isEn ? "Hide QR Code" : "Sembunyikan QR Code") : isEn ? "Generate QR Code" : "Tampilkan QR Code Produk"}</span>
            </button>

            {showQr && (
              <button
                type="button"
                onClick={handleDownloadQr}
                className="vt-btn vt-btn-pink px-3 py-1.5 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer shadow-sm hover:brightness-110 min-h-[44px] sm:min-h-[32px]"
              >
                <Download className="h-3 w-3" />
                <span>{isEn ? "Download QR (PNG)" : "Unduh QR (PNG)"}</span>
              </button>
            )}
          </div>

          {showQr && (
            <div className="p-3 bg-white rounded border border-border text-center space-y-2 animate-in fade-in max-w-[200px] mx-auto">
              {qrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qrDataUrl} alt="Product QR Code" className="w-36 h-36 mx-auto object-contain" />
              ) : (
                <div className="w-36 h-36 mx-auto flex items-center justify-center text-[10px] text-gray-500 font-mono">
                  Generating QR...
                </div>
              )}
              <p className="text-[10px] text-gray-500 font-mono">Scan to open product</p>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
