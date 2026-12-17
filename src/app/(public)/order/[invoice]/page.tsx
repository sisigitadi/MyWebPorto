import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Receipt } from "lucide-react";
import { getOrderByInvoice, getStoreConfig } from "@/lib/order-actions";
import { localeAlternates, shareImage } from "@/lib/seo";
import { canonicalBaseUrl } from "@/lib/canonical-host";
import { OrderTrackerClient } from "./order-tracker-client";

interface PageProps {
  params: Promise<{ invoice: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { invoice } = await params;
  const baseUrl = canonicalBaseUrl();
  const pageTitle = `Invoice ${invoice} - Status Pesanan: Sigit Adi`;
  const pageDesc = `Lacak status pesanan resmi ${invoice} di toko digital Sigit Adi.`;
  const pageUrl = `${baseUrl}/order/${invoice}`;
  const shareCard = shareImage(
    `${baseUrl}/api/og?section=order&badge=INVOICE`,
    baseUrl,
    pageTitle
  );

  return {
    title: pageTitle,
    description: pageDesc,
    robots: { index: false, follow: false },
    alternates: localeAlternates(pageUrl),
    openGraph: {
      title: pageTitle,
      description: pageDesc,
      url: pageUrl,
      type: "website",
      images: [shareCard],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: pageDesc,
      images: [shareCard.url],
    },
  };
}

export default async function OrderDetailPage({ params }: PageProps) {
  const { invoice } = await params;
  const [order, storeConfig] = await Promise.all([
    getOrderByInvoice(invoice),
    getStoreConfig(),
  ]);

  if (!order) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full vt-card p-6 text-center space-y-4 font-mono text-xs">
          <Receipt className="h-10 w-10 text-muted-foreground mx-auto" />
          <h1 className="text-base font-bold font-heading">PESANAN TIDAK DITEMUKAN</h1>
          <p className="text-muted-foreground">
            Nomor invoice <span className="font-bold text-foreground">{invoice}</span> tidak ditemukan dalam database.
          </p>
          <div className="pt-2">
            <Link href="/#produk" className="vt-btn vt-btn-chrome px-4 py-2 min-h-[44px] sm:min-h-[32px] inline-flex items-center gap-1.5 font-bold">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Toko</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 w-full overflow-y-auto vt-scrollbar py-4 sm:py-8 md:py-14 vt-crt-on">
      <div className="max-w-3xl mx-auto px-2 sm:px-6 space-y-6">
        {/* Nav header */}
        <div className="flex items-center justify-between gap-2 print-hidden">
          <Link
            href="/#produk"
            className="vt-btn vt-btn-chrome min-h-[44px] sm:min-h-[32px] px-3 font-mono text-xs font-bold inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Toko</span>
          </Link>
          <span className="text-[11px] font-mono text-muted-foreground">
            Status Terverifikasi Sistem
          </span>
        </div>

        {/* Client Interactive Wrapper (Print trigger, WhatsApp, dll) */}
        <OrderTrackerClient order={order} storeConfig={storeConfig} />
      </div>
    </div>
  );
}
