"use client";

import Link from "next/link";
import { isSafePaymentProofUrl, isSafeProjectUrl } from "@/lib/url-safety";
import {
  ArrowUpRight,
  Briefcase,
  Check,
  CreditCard,
  ExternalLink,
  MessageCircle,
  RefreshCw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Order } from "@/db/schema";
import {
  STATUS_CONFIG,
  type OrderStatusType,
  renderOrderAmount,
} from "@/components/admin/orders/order-status-config";

interface OrderDetailDialogProps {
  selectedOrder: Order | null;
  detailModalOpen: boolean;
  onDetailModalOpenChange: (open: boolean) => void;
  editStatus: OrderStatusType;
  onEditStatusChange: (status: OrderStatusType) => void;
  editProjectUrl: string;
  onEditProjectUrlChange: (url: string) => void;
  editAdminNotes: string;
  onEditAdminNotesChange: (notes: string) => void;
  isSaving: boolean;
  onSaveOrderStatus: () => void;
  proofZoomUrl: string | null;
  onProofZoomUrlChange: (url: string | null) => void;
}

/** Order detail inspection/edit modal and payment proof zoom lightbox. */
export function OrderDetailDialog({
  selectedOrder,
  detailModalOpen,
  onDetailModalOpenChange,
  editStatus,
  onEditStatusChange,
  editProjectUrl,
  onEditProjectUrlChange,
  editAdminNotes,
  onEditAdminNotesChange,
  isSaving,
  onSaveOrderStatus,
  proofZoomUrl,
  onProofZoomUrlChange,
}: OrderDetailDialogProps) {
  return (
    <>
      <Dialog open={detailModalOpen} onOpenChange={onDetailModalOpenChange}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto font-mono text-xs">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between text-base font-bold font-mono">
              <div className="flex items-center gap-2">
                <span>Detail Pesanan:</span>
                <span className="text-primary">{selectedOrder?.invoiceNumber}</span>
              </div>
              {selectedOrder && (
                <Badge
                  variant="outline"
                  className={
                    STATUS_CONFIG[selectedOrder.status as OrderStatusType]?.badgeClass || ""
                  }
                >
                  {STATUS_CONFIG[selectedOrder.status as OrderStatusType]?.label || selectedOrder.status}
                </Badge>
              )}
            </DialogTitle>
            <DialogDescription className="text-xs font-mono text-[var(--vt-ink-mute)]">
              Perbarui status pembayaran, catatan admin, atau sambungkan dengan ruang kerja proyek Agency Hub.
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4 py-2">
              <div className="p-3 bg-[var(--vt-edge-lo-1)] border border-[var(--vt-edge-lo-2)] rounded-xs space-y-1.5">
                <div className="text-[11px] font-bold text-[var(--vt-ink)] uppercase tracking-wider flex items-center justify-between">
                  <span>Informasi Pelanggan</span>
                  <a
                    href={`https://wa.me/${selectedOrder.customerPhone.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-800 dark:text-emerald-300 hover:underline flex items-center gap-1 text-xs lowercase"
                  >
                    <MessageCircle className="h-3 w-3" />
                    <span>Buka Chat WA</span>
                  </a>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[var(--vt-ink-mute)]">Nama: </span>
                    <span className="font-bold">{selectedOrder.customerName}</span>
                  </div>
                  <div>
                    <span className="text-[var(--vt-ink-mute)]">WhatsApp: </span>
                    <span className="font-bold">{selectedOrder.customerPhone}</span>
                  </div>
                  {selectedOrder.customerEmail && (
                    <div>
                      <span className="text-[var(--vt-ink-mute)]">Email: </span>
                      <span>{selectedOrder.customerEmail}</span>
                    </div>
                  )}
                  {selectedOrder.referralCode && (
                    <div>
                      <span className="text-[var(--vt-ink-mute)]">Kode Referral: </span>
                      <span className="text-purple-700 dark:text-purple-300 font-bold">{selectedOrder.referralCode}</span>
                    </div>
                  )}
                </div>
                {selectedOrder.customerAddress && (
                  <div className="text-xs pt-1 border-t border-[var(--vt-edge-lo-2)]">
                    <span className="text-[var(--vt-ink-mute)]">Alamat: </span>
                    <span>{selectedOrder.customerAddress}</span>
                  </div>
                )}
                {selectedOrder.customerNotes && (
                  <div className="text-xs pt-1 border-t border-[var(--vt-edge-lo-2)] text-amber-800 dark:text-amber-300">
                    <span className="font-bold">Catatan Pembeli: </span>
                    <span>{selectedOrder.customerNotes}</span>
                  </div>
                )}
              </div>

              <div className="border border-[var(--vt-edge-lo-2)] rounded-xs overflow-hidden">
                <div className="p-2 bg-[var(--vt-edge-hi-2)] text-[11px] font-bold uppercase tracking-wider">
                  Produk Dalam Pesanan
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Produk</TableHead>
                      <TableHead className="text-xs text-center w-16">Qty</TableHead>
                      <TableHead className="text-xs text-right w-24">Harga</TableHead>
                      <TableHead className="text-xs text-right w-28">Subtotal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Array.isArray(selectedOrder.items) &&
                      selectedOrder.items.map((it, idx) => (
                        <TableRow key={idx}>
                          <TableCell className="text-xs font-bold">{it.title}</TableCell>
                          <TableCell className="text-xs text-center">{it.quantity}</TableCell>
                          <TableCell className="text-xs text-right">
                            {renderOrderAmount(it.price, selectedOrder.currency)}
                          </TableCell>
                          <TableCell className="text-xs text-right font-bold">
                            {renderOrderAmount(it.subtotal, selectedOrder.currency)}
                          </TableCell>
                        </TableRow>
                      ))}
                    <TableRow className="bg-[var(--vt-edge-lo-1)] font-bold">
                      <TableCell colSpan={3} className="text-right text-xs">
                        Total Pembayaran ({selectedOrder.currency}):
                      </TableCell>
                      <TableCell className="text-right text-xs text-primary">
                        {renderOrderAmount(selectedOrder.totalAmount, selectedOrder.currency)}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>

              {selectedOrder.paymentProofUrl && isSafePaymentProofUrl(selectedOrder.paymentProofUrl) && (
                <div className="p-3 bg-[var(--vt-edge-lo-1)] border border-[var(--vt-edge-lo-2)] rounded-xs space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-3.5 w-3.5 text-primary" />
                      <span>Bukti Pembayaran dari Pembeli</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {editStatus === "pending" && (
                        <button
                          type="button"
                          onClick={() => onEditStatusChange("paid")}
                          className="vt-btn px-2 py-0.5 text-[10px] font-bold bg-emerald-700 text-white hover:bg-emerald-800 flex items-center gap-1 cursor-pointer rounded-xs"
                        >
                          <Check className="h-3 w-3" />
                          <span>Verifikasi & Tandai Lunas</span>
                        </button>
                      )}
                      <a
                        href={selectedOrder.paymentProofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline flex items-center gap-1 text-[11px]"
                      >
                        <span>Buka Gambar Penuh</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                  <div className="max-h-48 overflow-hidden rounded-xs border border-[var(--vt-edge-lo-2)] bg-black/20 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedOrder.paymentProofUrl}
                      alt="Bukti Transfer"
                      className="max-h-48 object-contain"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <Label className="text-xs font-bold font-mono">Ubah Status Pesanan</Label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                  {(["pending", "paid", "processing", "completed", "cancelled"] as OrderStatusType[]).map(
                    (st) => {
                      const cfg = STATUS_CONFIG[st];
                      const Icon = cfg.icon;
                      const isSelected = editStatus === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => onEditStatusChange(st)}
                          className={`p-2 rounded-xs border text-xs font-mono font-bold flex flex-col items-center gap-1 transition-colors ${
                            isSelected
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-[var(--vt-edge-lo-1)] border-[var(--vt-edge-lo-2)] text-[var(--vt-ink)] hover:bg-[var(--vt-edge-hi-1)]"
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          <span>{cfg.label}</span>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <div className="p-3 bg-blue-500/5 border border-blue-500/20 rounded-xs space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-blue-800 dark:text-blue-400">
                    <Briefcase className="h-3.5 w-3.5" />
                    <span>Tautan Pengiriman / Akses Unduhan / Workspace</span>
                  </div>
                  {editProjectUrl && isSafeProjectUrl(editProjectUrl) && (
                    <a
                      href={editProjectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-blue-800 dark:text-blue-400 hover:underline flex items-center gap-1"
                    >
                      <span>Buka Tautan</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <p className="text-[11px] text-[var(--vt-ink-mute)]">
                  Masukkan tautan Google Drive, Notion, GitHub repo, file download, atau ruang kerja Agency Hub:
                </p>
                <Input
                  type="url"
                  placeholder="https://drive.google.com/... atau https://agency.sigitadi.id/..."
                  value={editProjectUrl}
                  onChange={(e) => onEditProjectUrlChange(e.target.value)}
                  className="h-8 text-xs font-mono bg-background"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold font-mono">
                  Catatan Admin (Nomor Resi / Lisensi Digital / Memo Internal)
                </Label>
                <Textarea
                  placeholder="Contoh: Lisensi dikirim via WA, resi JNE: 12345678, brief sudah didiskusikan..."
                  value={editAdminNotes}
                  onChange={(e) => onEditAdminNotesChange(e.target.value)}
                  rows={3}
                  className="text-xs font-mono bg-background"
                />
              </div>
            </div>
          )}

          <DialogFooter className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[var(--vt-edge-lo-2)]">
            {selectedOrder && (
              <Button
                variant="outline"
                size="sm"
                asChild
                className="font-mono text-xs gap-1.5 sm:mr-auto"
              >
                <Link href={`/order/${selectedOrder.invoiceNumber}`} target="_blank">
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Buka Invoice Publik</span>
                </Link>
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={() => onDetailModalOpenChange(false)}
              className="font-mono text-xs"
            >
              Batal
            </Button>
            <Button
              size="sm"
              onClick={onSaveOrderStatus}
              disabled={isSaving}
              className="font-mono text-xs gap-1.5"
            >
              {isSaving ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Simpan Perubahan</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(proofZoomUrl)} onOpenChange={(open) => !open && onProofZoomUrlChange(null)}>
        <DialogContent className="max-w-xl font-mono text-xs">
          <DialogHeader>
            <DialogTitle className="text-sm font-bold flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-primary" />
              <span>Pratinjau Bukti Transfer</span>
            </DialogTitle>
          </DialogHeader>
          {proofZoomUrl && isSafePaymentProofUrl(proofZoomUrl) && (
            <div className="space-y-3">
              <div className="max-h-[70vh] overflow-auto rounded border border-border bg-black/20 flex items-center justify-center p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={proofZoomUrl} alt="Bukti Transfer Pembeli" className="max-h-[65vh] object-contain" />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" asChild className="font-mono text-xs">
                  <a href={proofZoomUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-3.5 w-3.5 mr-1" />
                    <span>Buka Tab Baru</span>
                  </a>
                </Button>
                <Button size="sm" onClick={() => onProofZoomUrlChange(null)} className="font-mono text-xs">
                  Tutup
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
