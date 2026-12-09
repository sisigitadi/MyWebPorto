"use client";

import {
  FileSpreadsheet,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  User,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Customer } from "@/db/schema";
import { formatIdr } from "@/lib/whatsapp-order";

interface CustomersDirectoryTabProps {
  customers: Customer[];
  isLoading: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  onExportCsv: () => void;
  onOpenPromoChat: (customer: Customer) => void;
}

/** Customer CRM directory table and mobile card view for admin orders. */
export function CustomersDirectoryTab({
  customers,
  isLoading,
  search,
  onSearchChange,
  onExportCsv,
  onOpenPromoChat,
}: CustomersDirectoryTabProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 bg-[var(--vt-edge-lo-1)] border border-[var(--vt-edge-lo-2)] rounded-xs">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--vt-ink-mute)]" />
          <Input
            type="text"
            placeholder="Cari..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-8 h-8 text-xs font-mono bg-background"
          />
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={onExportCsv}
          className="h-8 text-xs font-mono gap-1.5 shrink-0"
        >
          <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
          <span>Ekspor CSV Pelanggan</span>
        </Button>
      </div>

      {/* Customers Mobile Cards (<md) */}
      <div className="md:hidden space-y-2.5">
        {isLoading ? (
          <div className="p-8 text-center border border-[var(--vt-edge-lo-2)] rounded-xs bg-[var(--vt-edge-lo-1)] text-xs font-mono text-[var(--vt-ink-mute)]">
            <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2 text-primary" />
            Memuat data direktori pelanggan...
          </div>
        ) : customers.length === 0 ? (
          <div className="p-8 text-center border border-[var(--vt-edge-lo-2)] rounded-xs bg-[var(--vt-edge-lo-1)] text-xs font-mono text-[var(--vt-ink-mute)]">
            <User className="h-8 w-8 mx-auto mb-2 opacity-30" />
            Belum ada data pelanggan yang tercatat.
          </div>
        ) : (
          customers.map((cust) => {
            const tagsList = Array.isArray(cust.tags) ? cust.tags : [];
            const lastOrderDate = cust.lastOrderAt
              ? new Date(cust.lastOrderAt).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })
              : "-";
            return (
              <div
                key={`mc-${cust.id}`}
                className="p-3 border border-[var(--vt-edge-lo-2)] rounded-xs bg-[var(--vt-card)] space-y-2 font-mono text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-[var(--vt-ink)] truncate">{cust.name}</p>
                    <p className="text-[10px] text-[var(--vt-ink-mute)]">
                      Terakhir order: {lastOrderDate}
                    </p>
                  </div>
                  <Badge variant="secondary" className="font-mono text-[10px] shrink-0">
                    {cust.totalOrders}x order
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <a
                    href={`https://wa.me/${cust.phone.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-700 dark:text-emerald-400 font-bold hover:underline flex items-center gap-1"
                  >
                    <Phone className="h-3 w-3" />
                    <span>{cust.phone}</span>
                  </a>
                  <span className="font-bold text-[var(--vt-ink)]">{formatIdr(cust.totalSpent)}</span>
                </div>
                {tagsList.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {tagsList.map((tag, idx) => (
                      <Badge key={idx} variant="outline" className="text-[9px] h-4 px-1.5 font-mono">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onOpenPromoChat(cust)}
                  className="w-full min-h-[44px] h-9 text-xs font-mono gap-1.5 text-emerald-800 dark:text-emerald-300 font-semibold"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Chat Promo WhatsApp</span>
                </Button>
              </div>
            );
          })
        )}
      </div>

      {/* Customers Table (Desktop >=md) */}
      <div className="hidden md:block border border-[var(--vt-edge-lo-2)] rounded-xs bg-[var(--vt-edge-lo-1)] overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-[var(--vt-edge-hi-2)]">
              <TableRow>
                <TableHead className="font-mono text-xs">Nama Pelanggan</TableHead>
                <TableHead className="font-mono text-xs">Kontak WhatsApp</TableHead>
                <TableHead className="font-mono text-xs">Email / Alamat</TableHead>
                <TableHead className="font-mono text-xs text-center">Total Order</TableHead>
                <TableHead className="font-mono text-xs text-right">Total Belanja (LTV)</TableHead>
                <TableHead className="font-mono text-xs">Tag / Segmen</TableHead>
                <TableHead className="font-mono text-xs text-right">Aksi CRM</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-xs font-mono text-[var(--vt-ink-mute)]">
                    <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2 text-primary" />
                    Memuat data direktori pelanggan...
                  </TableCell>
                </TableRow>
              ) : customers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-xs font-mono text-[var(--vt-ink-mute)]">
                    <User className="h-8 w-8 mx-auto mb-2 opacity-30" />
                    Belum ada data pelanggan yang tercatat.
                  </TableCell>
                </TableRow>
              ) : (
                customers.map((cust) => {
                  const tagsList = Array.isArray(cust.tags) ? cust.tags : [];
                  const lastOrderDate = cust.lastOrderAt
                    ? new Date(cust.lastOrderAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "-";

                  return (
                    <TableRow key={cust.id} className="hover:bg-[var(--vt-edge-hi-1)]">
                      <TableCell className="font-mono text-xs font-bold text-[var(--vt-ink)]">
                        <div className="flex items-center gap-1.5">
                          <span>{cust.name}</span>
                        </div>
                        <div className="text-[10px] font-mono text-[var(--vt-ink-mute)] font-normal mt-0.5">
                          Terakhir order: {lastOrderDate}
                        </div>
                      </TableCell>

                      <TableCell className="font-mono text-xs text-emerald-800 dark:text-emerald-300">
                        <a
                          href={`https://wa.me/${cust.phone.replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline flex items-center gap-1"
                        >
                          <Phone className="h-3 w-3" />
                          <span>{cust.phone}</span>
                        </a>
                      </TableCell>

                      <TableCell className="font-mono text-xs text-[var(--vt-ink-mute)] max-w-[200px] truncate">
                        {cust.email || cust.address || "-"}
                      </TableCell>

                      <TableCell className="text-center">
                        <Badge variant="secondary" className="font-mono text-xs">
                          {cust.totalOrders}x
                        </Badge>
                      </TableCell>

                      <TableCell className="text-right font-mono text-xs font-bold text-[var(--vt-ink)]">
                        {formatIdr(cust.totalSpent)}
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-wrap gap-1 max-w-[220px]">
                          {tagsList.length === 0 ? (
                            <span className="text-[10px] font-mono text-[var(--vt-ink-mute)]">-</span>
                          ) : (
                            tagsList.map((tag, idx) => (
                              <Badge
                                key={idx}
                                variant="outline"
                                className="text-[9px] h-4 px-1.5 font-mono"
                              >
                                {tag}
                              </Badge>
                            ))
                          )}
                        </div>
                      </TableCell>

                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onOpenPromoChat(cust)}
                          className="h-9 sm:h-7 px-2.5 sm:px-2 text-xs font-mono gap-1 text-emerald-800 dark:text-emerald-300 font-semibold hover:text-emerald-900"
                        >
                          <MessageCircle className="h-3 w-3" />
                          <span>Chat Promo</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
