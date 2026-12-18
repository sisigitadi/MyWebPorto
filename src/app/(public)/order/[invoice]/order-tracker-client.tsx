"use client";

import React, { useEffect, useState } from "react";
import {
  Package,
  ExternalLink,
  Printer,
  Copy,
  Check,
  MessageCircle,
  Briefcase,
  AlertCircle,
  Maximize2,
  Download,
  X,
  FileText,
  Upload,
  Loader2,
} from "lucide-react";
import type { Order } from "@/db/schema";
import { type StoreConfig, uploadPaymentProof } from "@/lib/order-actions";
import { formatIdr, formatUsd } from "@/lib/whatsapp-order";
import { OSWindow } from "@/components/public/os/os-window";
import { PrintableInvoice } from "@/components/public/printable-invoice";
import { isSafePaymentProofUrl, isSafeProjectUrl } from "@/lib/url-safety";
import { toast } from "sonner";

interface OrderTrackerClientProps {
  order: Order;
  storeConfig: StoreConfig;
}

export function OrderTrackerClient({ order, storeConfig }: OrderTrackerClientProps) {
  const [copiedBankId, setCopiedBankId] = useState<string | null>(null);
  const [qrisZoomOpen, setQrisZoomOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"interactive" | "sheet">("interactive");
  const [paymentProofUrl, setPaymentProofUrl] = useState<string | null>(order.paymentProofUrl || null);
  const [isUploadingProof, setIsUploadingProof] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const safePaymentProofUrl =
    paymentProofUrl && isSafePaymentProofUrl(paymentProofUrl) ? paymentProofUrl : null;

  useEffect(() => {
    if (!qrisZoomOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setQrisZoomOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [qrisZoomOpen]);

  const handleUploadProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.error("Pilih file gambar bukti transfer terlebih dahulu.");
      return;
    }
    setIsUploadingProof(true);
    try {
      const fd = new FormData();
      fd.append("file", selectedFile);
      const res = await uploadPaymentProof(order.invoiceNumber, fd);
      if (res.success && res.paymentProofUrl) {
        setPaymentProofUrl(res.paymentProofUrl);
        toast.success(res.message || "Bukti transfer berhasil diunggah!");
        setSelectedFile(null);
      } else {
        toast.error(res.error || "Gagal mengunggah bukti transfer.");
      }
    } catch (err) {
      console.error("Upload error:", err);
      toast.error("Terjadi kesalahan saat mengunggah bukti pembayaran.");
    } finally {
      setIsUploadingProof(false);
    }
  };

  const formattedTotal =
    order.currency === "USD"
      ? formatUsd(order.totalAmount)
      : formatIdr(order.totalAmount);

  const orderDate = new Date(order.createdAt);
  const dd = String(orderDate.getDate()).padStart(2, "0");
  const mm = String(orderDate.getMonth() + 1).padStart(2, "0");
  const yyyy = orderDate.getFullYear();
  const hh = String(orderDate.getHours()).padStart(2, "0");
  const min = String(orderDate.getMinutes()).padStart(2, "0");
  const dateFormatted = `${dd}/${mm}/${yyyy} pukul ${hh}.${min}`;

  const statusColors = {
    pending: "bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/40",
    paid: "bg-blue-500/20 text-blue-800 dark:text-blue-300 border-blue-500/40",
    processing: "bg-indigo-500/20 text-indigo-800 dark:text-indigo-300 border-indigo-500/40",
    completed: "bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-500/40",
    cancelled: "bg-red-500/20 text-red-700 dark:text-red-300 border-red-500/40",
  };

  const statusLabels = {
    pending: "Menunggu Pembayaran / Verifikasi",
    paid: "Pembayaran Diterima",
    processing: "Sedang Diproses / Akses Dikirim",
    completed: "Pesanan Selesai",
    cancelled: "Pesanan Dibatalkan",
  };

  const currentStatus = (order.status || "pending") as keyof typeof statusLabels;

  const handleCopyBank = (accNumber: string, bankName: string, id: string) => {
    navigator.clipboard.writeText(accNumber.replace(/\s+/g, ""));
    setCopiedBankId(id);
    setTimeout(() => setCopiedBankId(null), 2000);
    toast.success(`Nomor rekening ${bankName} berhasil disalin!`);
  };

  const handleDownloadQris = async () => {
    if (!storeConfig.qrisImageUrl) return;
    try {
      const res = await fetch(storeConfig.qrisImageUrl);
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `QRIS-Payment-${order.invoiceNumber}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success("Gambar QRIS berhasil diunduh!");
    } catch {
      window.open(storeConfig.qrisImageUrl, "_blank");
    }
  };

  const cleanAdminPhone = (storeConfig.adminWhatsapp || "").replace(/\D/g, "");
  const waChatUrl = cleanAdminPhone
    ? `https://wa.me/${cleanAdminPhone}?text=${encodeURIComponent(
      `Halo Admin, saya ingin menanyakan perkembangan pesanan saya [${order.invoiceNumber}] atas nama ${order.customerName}. Terima kasih!`
    )}`
    : "";
  const waProofUrl = cleanAdminPhone
    ? `https://wa.me/${cleanAdminPhone}?text=${encodeURIComponent(
      `Halo Admin, saya ingin konfirmasi pembayaran untuk pesanan [${order.invoiceNumber}] atas nama ${order.customerName} (Total: ${order.currency === "USD" ? formatUsd(order.totalAmount) : formatIdr(order.totalAmount)}). Berikut saya lampirkan foto/screenshot bukti transfernya. Terima kasih!`
    )}`
    : "";

  return (
    <>
      {/* 1. LEMBAR INVOICE RESMI (SELALU DICETAK SECARA OTENTIK STANDAR A4) */}
      <div className="hidden print:block printable-invoice-sheet">
        <PrintableInvoice order={order} storeConfig={storeConfig} isPrintOnly />
      </div>

      {/* 2. MODE PRATINJAU LEMBAR RESMI A4 (DI LAYAR) */}
      {viewMode === "sheet" && (
        <div className="screen-only-tracker space-y-4">
          {/* Action Toolbar Pratinjau */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-[var(--vt-card)] vt-card-inset rounded-xs border border-[var(--vt-edge-lo-2)] text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[var(--vt-ink)]">Tampilan Pratinjau:</span>
              <span className="text-muted-foreground text-[11px]">Format Faktur Cetak A4</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setViewMode("interactive")}
                className="vt-btn vt-btn-chrome px-3 py-1.5 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer min-h-[44px] sm:min-h-[32px]"
              >
                <Package className="h-3.5 w-3.5" />
                <span>Mode Interaktif</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="vt-btn vt-btn-pink px-4 py-1.5 font-bold text-xs text-white inline-flex items-center gap-1.5 cursor-pointer shadow-md hover:brightness-110 min-h-[44px] sm:min-h-[32px]"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Cetak / Simpan PDF</span>
              </button>
            </div>
          </div>

          {/* Lembar Invoice Asli di Layar */}
          <div className="p-1 sm:p-4 bg-muted/40 rounded-xs border border-border">
            <PrintableInvoice order={order} storeConfig={storeConfig} />
          </div>
        </div>
      )}

      {/* 3. MODE INTERAKTIF RETRO OS WINDOW */}
      {viewMode === "interactive" && (
        <OSWindow
          title={`Invoice_${order.invoiceNumber}.pdf`}
          icon={<Package className="h-3.5 w-3.5 text-[#ffd400]" />}
          statusText={`Order_Status // ${currentStatus.toUpperCase()} // Live`}
          className="screen-only-tracker"
          bodyClassName="p-4 sm:p-6 space-y-6 font-mono text-xs"
        >
          {/* Header Invoice */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">
                STATUS PESANAN RESMI
              </span>
              <h1 className="text-xl sm:text-2xl font-bold font-heading tracking-wide text-[var(--vt-ink)]">
                {order.invoiceNumber}
              </h1>
              <p className="text-[11px] text-muted-foreground">{dateFormatted}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-3 py-1 rounded-xs text-xs font-pixel font-bold border ${statusColors[currentStatus] || "bg-muted"}`}
              >
                {statusLabels[currentStatus] || currentStatus}
              </span>

              {/* Toggle Mode Lembar A4 */}
              <button
                type="button"
                onClick={() => setViewMode("sheet")}
                className="vt-btn vt-btn-chrome min-h-[44px] sm:min-h-[32px] px-2.5 font-mono text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                title="Buka pratinjau lembar faktur formal A4"
              >
                <FileText className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Format A4</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="vt-btn vt-btn-pink min-h-[44px] sm:min-h-[32px] px-3 font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer text-white shadow-xs hover:brightness-110"
                title="Cetak faktur resmi asli standar A4 / PDF"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Cetak Invoice</span>
              </button>
            </div>
          </div>

          {/* Status Timeline Stepper */}
          <div className="p-4 bg-[var(--vt-card)] vt-card-inset rounded-xs border border-[var(--vt-edge-lo-2)]">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="space-y-1">
                <div className="h-7 w-7 rounded-full bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 mx-auto flex items-center justify-center font-bold">
                  ✓
                </div>
                <p className="font-bold text-[11px]">1. Pesanan Dibuat</p>
                <p className="text-[10px] text-muted-foreground">Tercatat di sistem</p>
              </div>

              <div className="space-y-1">
                <div
                  className={`h-7 w-7 rounded-full mx-auto flex items-center justify-center font-bold ${currentStatus !== "pending" && currentStatus !== "cancelled"
                    ? "bg-emerald-500/20 text-emerald-800 dark:text-emerald-300"
                    : "bg-amber-500/20 text-amber-800 dark:text-amber-300"
                    }`}
                >
                  {currentStatus !== "pending" && currentStatus !== "cancelled" ? "✓" : "2"}
                </div>
                <p className="font-bold text-[11px]">2. Pembayaran</p>
                <p className="text-[10px] text-muted-foreground">
                  {currentStatus === "pending" ? "Menunggu verifikasi" : "Terverifikasi"}
                </p>
              </div>

              <div className="space-y-1">
                <div
                  className={`h-7 w-7 rounded-full mx-auto flex items-center justify-center font-bold ${currentStatus === "processing" || currentStatus === "completed"
                    ? "bg-emerald-500/20 text-emerald-800 dark:text-emerald-300"
                    : "bg-muted text-muted-foreground"
                    }`}
                >
                  {currentStatus === "completed" ? "✓" : "3"}
                </div>
                <p className="font-bold text-[11px]">3. Proses Pengerjaan</p>
                <p className="text-[10px] text-muted-foreground">Akses / Milestone</p>
              </div>

              <div className="space-y-1">
                <div
                  className={`h-7 w-7 rounded-full mx-auto flex items-center justify-center font-bold ${currentStatus === "completed"
                    ? "bg-emerald-500/20 text-emerald-800 dark:text-emerald-300"
                    : "bg-muted text-muted-foreground"
                    }`}
                >
                  {currentStatus === "completed" ? "✓" : "4"}
                </div>
                <p className="font-bold text-[11px]">4. Selesai</p>
                <p className="text-[10px] text-muted-foreground">Serah terima tuntas</p>
              </div>
            </div>
          </div>

          {/* Project Link if Jasa / Agency Hub vs Digital Download */}
          {order.projectUrl && isSafeProjectUrl(order.projectUrl) && (
            (() => {
              // "freelanceops" tetap dikenali untuk projectUrl lama di database.
              const isAgencyWorkspace = order.projectUrl.includes("agency.sigitadi.id") || order.projectUrl.includes("freelanceops") || (order.items || []).some((it) => it.title.toLowerCase().includes("jasa") || it.title.toLowerCase().includes("proyek"));
              if (isAgencyWorkspace) {
                return (
                  <div className="p-3 bg-primary/10 border border-primary/30 rounded-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in">
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-5 w-5 text-primary shrink-0" />
                      <div>
                        <p className="font-bold text-xs text-foreground">Ruang Kerja Proyek Agency Hub Aktif</p>
                        <p className="text-[11px] text-muted-foreground">
                          Proyek Anda sedang dikelola di portal workspace Agency Hub.
                        </p>
                      </div>
                    </div>
                    <a
                      href={order.projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="vt-btn vt-btn-pink px-4 py-2 text-xs font-bold text-white flex items-center justify-center gap-1.5 shadow-sm hover:brightness-110 shrink-0 cursor-pointer min-h-[44px] sm:min-h-[32px]"
                    >
                      <span>Buka Ruang Kerja Proyek</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                );
              }
              return (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in">
                  <div className="flex items-center gap-2">
                    <Download className="h-5 w-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <div>
                      <p className="font-bold text-xs text-foreground">Akses & Unduh Produk Digital Anda</p>
                      <p className="text-[11px] text-muted-foreground">
                        Produk digital Anda siap diakses melalui tautan resmi di bawah ini:
                      </p>
                    </div>
                  </div>
                  <a
                    href={order.projectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="vt-btn bg-emerald-700 hover:bg-emerald-800 px-4 py-2 text-xs font-bold text-white flex items-center justify-center gap-1.5 shadow-sm hover:brightness-110 shrink-0 cursor-pointer min-h-[44px] sm:min-h-[32px]"
                  >
                    <span>Akses / Unduh Produk Digital</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              );
            })()
          )}

          {/* Customer & Payment Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 bg-muted/40 rounded-xs border border-border space-y-1.5">
              <span className="font-bold text-[11px] text-primary uppercase block">Data Pemesan</span>
              <p className="font-bold text-xs">{order.customerName}</p>
              <p className="text-[11px] text-muted-foreground">{order.customerPhone}</p>
              {order.customerEmail && <p className="text-[11px] text-muted-foreground">{order.customerEmail}</p>}
              {order.customerAddress && <p className="text-[11px] text-muted-foreground">{order.customerAddress}</p>}
            </div>

            <div className="p-3 bg-muted/40 rounded-xs border border-border space-y-1.5">
              <span className="font-bold text-[11px] text-primary uppercase block">Detail Pembayaran</span>
              <div className="flex justify-between items-center text-xs">
                <span className="text-muted-foreground">Metode Bayar:</span>
                <span className="font-bold uppercase">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-muted-foreground">Mata Uang:</span>
                <span className="font-bold">{order.currency}</span>
              </div>
              <div className="flex justify-between items-center text-xs pt-1 border-t border-border">
                <span className="font-bold">Total Pembayaran:</span>
                <span className="font-extrabold text-sm text-emerald-800 dark:text-emerald-300 font-pixel">
                  {formattedTotal}
                </span>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="space-y-2">
            <span className="font-bold text-[11px] text-primary uppercase block">Daftar Produk / Jasa Dipesan</span>
            <div className="border border-border rounded-xs overflow-x-auto vt-scrollbar">
              <table className="w-full min-w-[480px] text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-muted/60 border-b border-border">
                    <th className="p-2.5 font-bold">Item</th>
                    <th className="p-2.5 font-bold text-center w-16">Qty</th>
                    <th className="p-2.5 font-bold text-right w-28">Harga</th>
                    <th className="p-2.5 font-bold text-right w-28">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {(order.items || []).map((it, idx) => (
                    <tr key={idx} className="border-b border-border/60 last:border-none">
                      <td className="p-2.5 font-medium">{it.title}</td>
                      <td className="p-2.5 text-center">{it.quantity}</td>
                      <td className="p-2.5 text-right font-mono">
                        {order.currency === "USD" ? formatUsd(it.price) : formatIdr(it.price)}
                      </td>
                      <td className="p-2.5 text-right font-mono font-bold">
                        {order.currency === "USD" ? formatUsd(it.subtotal) : formatIdr(it.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Catatan Admin jika ada */}
          {order.adminNotes && (
            <div className="p-3 bg-muted/60 border border-border rounded-xs space-y-1">
              <span className="font-bold text-[11px] text-primary block">Catatan Admin:</span>
              <p className="text-xs whitespace-pre-line text-foreground">{order.adminNotes}</p>
            </div>
          )}

          {/* Instruksi Pembayaran jika Status masih PENDING */}
          {currentStatus === "pending" && (
            <div className="p-4 bg-[var(--vt-card)] border-2 border-amber-500/30 rounded-xs space-y-3">
              <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span className="font-bold text-xs font-pixel">PANDUAN PENYELESAIAN PEMBAYARAN</span>
              </div>

              {/* QRIS jika metode QRIS */}
              {order.paymentMethod === "qris" && storeConfig.qrisImageUrl && (
                <div className="p-3 bg-white text-black rounded border border-border text-center space-y-2 max-w-xs mx-auto">
                  <p className="text-xs font-bold">Scan Barcode QRIS di bawah ini:</p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={storeConfig.qrisImageUrl}
                    alt="QRIS Barcode"
                    className="w-48 h-48 mx-auto object-contain cursor-pointer"
                    onClick={() => setQrisZoomOpen(true)}
                  />
                  <div className="flex items-center justify-center gap-2 pt-1 font-mono">
                    <button
                      type="button"
                      onClick={() => setQrisZoomOpen(true)}
                      className="vt-btn vt-btn-chrome px-3 py-1 text-[11px] font-bold flex items-center gap-1 cursor-pointer min-h-[44px] sm:min-h-[32px]"
                    >
                      <Maximize2 className="h-3 w-3" />
                      <span>Perbesar</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadQris}
                      className="vt-btn vt-btn-pink px-3 py-1 text-[11px] font-bold text-white flex items-center gap-1 cursor-pointer min-h-[44px] sm:min-h-[32px]"
                    >
                      <Download className="h-3 w-3" />
                      <span>Unduh QRIS</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Rekening jika Transfer Bank */}
              {order.paymentMethod === "bank" && (
                (() => {
                  const activeBanks = (storeConfig.bankAccounts || []).filter((b) => b.isActive !== false);
                  if (activeBanks.length === 0) return null;
                  return (
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold">Kirim transfer ke salah satu rekening berikut:</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {activeBanks.map((acc) => (
                          <div
                            key={acc.id}
                            className="p-2.5 bg-muted/60 rounded border border-border flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <span className="font-bold text-xs text-primary">{acc.bankName}</span>
                              <p className="font-mono font-extrabold text-sm">{acc.accountNumber}</p>
                              {acc.accountHolder && (
                                <span className="text-[10px] text-muted-foreground">a.n. {acc.accountHolder}</span>
                              )}
                              {acc.notes && (
                                <span className="text-[9px] text-muted-foreground block">{acc.notes}</span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopyBank(acc.accountNumber, acc.bankName, acc.id)}
                              className="vt-btn vt-btn-chrome px-2.5 py-1 text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0 min-h-[44px] sm:min-h-[32px]"
                            >
                              {copiedBankId === acc.id ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                              <span>{copiedBankId === acc.id ? "Tersalin!" : "Salin"}</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()
              )}
            </div>
          )}

          {/* SEKSI KONFIRMASI & UPLOAD BUKTI TRANSFER */}
          {order.status !== "cancelled" && (
            <div className="p-4 bg-[var(--vt-card)] vt-card-inset border border-border rounded-xs space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-2.5">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" />
                  <span className="font-bold text-xs font-mono">KONFIRMASI BUKTI PEMBAYARAN</span>
                </div>
                {safePaymentProofUrl && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30 font-bold">
                    ✓ Bukti Terunggah
                  </span>
                )}
              </div>

              {safePaymentProofUrl ? (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-muted/40 rounded-xs border border-border">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={safePaymentProofUrl}
                      alt="Bukti Transfer"
                      className="h-16 w-16 object-cover rounded border border-border cursor-pointer hover:opacity-80"
                      onClick={() => window.open(safePaymentProofUrl, "_blank", "noopener,noreferrer")}
                    />
                    <div>
                      <p className="text-xs font-bold text-foreground">Bukti transfer tersimpan di sistem</p>
                      <p className="text-[11px] text-muted-foreground">
                        Admin sedang memverifikasi pembayaran Anda. Perlu mengganti bukti transfer? Hubungi admin via WhatsApp.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={safePaymentProofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="vt-btn vt-btn-chrome px-3 py-1.5 text-xs font-bold flex items-center gap-1 cursor-pointer min-h-[44px] sm:min-h-[32px]"
                    >
                      <span>Lihat Bukti</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              ) : storeConfig.allowPaymentProofUpload === false ? (
                <div className="p-3.5 bg-sky-500/10 border border-sky-500/30 rounded-xs space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <MessageCircle className="h-4 w-4 text-sky-700 dark:text-sky-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-foreground">
                        Konfirmasi Bukti Pembayaran via WhatsApp Admin
                      </p>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Upload bukti transfer mandiri via web sedang dinonaktifkan. Silakan kirimkan foto struk atau screenshot bukti transfer Anda langsung ke WhatsApp Admin agar pesanan dapat segera diverifikasi.
                      </p>
                    </div>
                  </div>

                  {cleanAdminPhone && (
                    <div className="pt-1 flex flex-wrap items-center gap-2">
                      <a
                        href={waProofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="vt-btn bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-4 py-2 inline-flex items-center gap-1.5 shadow-sm hover:brightness-110 cursor-pointer min-h-[44px] sm:min-h-[32px]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Kirim Bukti Pembayaran ke WhatsApp Admin</span>
                      </a>
                    </div>
                  )}
                </div>
              ) : (
                <form onSubmit={handleUploadProof} className="space-y-3">
                  <p className="text-xs text-muted-foreground">
                    Sudah melakukan transfer? Unggah foto/screenshot bukti transfer di bawah ini agar pesanan dapat segera diverifikasi:
                  </p>

                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    <label className="flex-1 w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed border-[var(--vt-edge-lo-2)] hover:border-primary/60 rounded-xs cursor-pointer bg-[var(--vt-paper)] transition-colors">
                      <Upload className="h-4 w-4 text-muted-foreground" />
                      <span className="text-xs font-mono font-medium truncate">
                        {selectedFile ? selectedFile.name : "Pilih gambar struk / screenshot transfer (Maks 5MB)"}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/jpg"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            if (file.size > 5 * 1024 * 1024) {
                              toast.error("Ukuran file maksimal 5MB!");
                              return;
                            }
                            setSelectedFile(file);
                          }
                        }}
                      />
                    </label>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <button
                        type="submit"
                        disabled={!selectedFile || isUploadingProof}
                        className="vt-btn vt-btn-pink py-2.5 px-4 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer shadow-sm hover:brightness-110 disabled:opacity-50 w-full sm:w-auto min-h-[44px] sm:min-h-[32px]"
                      >
                        {isUploadingProof ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>Mengunggah...</span>
                          </>
                        ) : (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Kirim Bukti Transfer</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-2 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden">
            <p className="text-[11px] text-muted-foreground text-center sm:text-left">
              Butuh bantuan atau ingin konfirmasi bukti transfer?
            </p>

            {waChatUrl && (
              <a
                href={waChatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="vt-btn vt-btn-pink py-2 px-4 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer shadow-md hover:brightness-110 w-full sm:w-auto min-h-[44px] sm:min-h-[32px]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Hubungi Admin via WhatsApp</span>
              </a>
            )}
          </div>
        </OSWindow>
      )}

      {/* Lightbox QRIS */}
      {qrisZoomOpen && storeConfig.qrisImageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Perbesar Barcode QRIS Resmi"
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setQrisZoomOpen(false)}
        >
          <div
            className="relative max-w-sm w-full bg-white rounded-lg p-5 shadow-2xl space-y-4 text-center text-black"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-2">
              <span className="text-xs font-bold font-mono">Barcode QRIS Resmi</span>
              <button
                type="button"
                aria-label="Tutup tampilan QRIS"
                onClick={() => setQrisZoomOpen(false)}
                className="min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 sm:h-8 sm:w-8 rounded-full bg-muted flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={storeConfig.qrisImageUrl} alt="QRIS Zoom" className="w-full h-auto object-contain mx-auto" />
            <button
              type="button"
              onClick={handleDownloadQris}
              className="vt-btn vt-btn-pink px-4 py-2 text-xs font-bold text-white w-full cursor-pointer shadow-sm min-h-[44px] sm:min-h-[32px]"
            >
              Unduh Barcode (PNG)
            </button>
          </div>
        </div>
      )}
    </>
  );
}
