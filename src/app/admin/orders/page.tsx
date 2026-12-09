"use client";

import { useState, useEffect, useTransition, useMemo } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Search,
  RefreshCw,
  ExternalLink,
  MessageCircle,
  CheckCircle2,
  Clock,
  Truck,
  Copy,
  Check,
  Trash2,
  Eye,
  FileSpreadsheet,
  AlertTriangle,
  User,
  Phone,
  Sparkles,
  ArrowUpRight,
  DollarSign,
  Briefcase,
  ShieldCheck,
  ZoomIn,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import {
  getOrders,
  updateOrderStatus,
  deleteOrder,
  expireStalePendingOrders,
  getCustomers,
  getStoreConfig,
  StoreConfig,
} from "@/lib/order-actions";
import {
  formatIdr,
  formatUsd,
  normalizeWhatsAppPhone,
  buildFollowUpPaymentUrl,
  buildFollowUpVerifiedUrl,
  buildFollowUpDeliveryUrl,
  buildFollowUpFreelanceOpsUrl,
  buildFollowUpCompletionUrl,
} from "@/lib/whatsapp-order";
import type { Order, Customer } from "@/db/schema";
import {
  STATUS_CONFIG,
  PAYMENT_METHOD_LABELS,
  renderOrderAmount,
  type OrderStatusType,
} from "@/components/admin/orders/order-status-config";
import { CustomersDirectoryTab } from "@/components/admin/orders/customers-directory-tab";
import { OrderDetailDialog } from "@/components/admin/orders/order-detail-dialog";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [storeConfig, setStoreConfig] = useState<StoreConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  // Filters & Search
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("all");
  const [orderSearch, setOrderSearch] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");

  // Modals
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<Order | null>(null);

  // Edit State in Modal
  const [editStatus, setEditStatus] = useState<OrderStatusType>("pending");
  const [editAdminNotes, setEditAdminNotes] = useState("");
  const [editProjectUrl, setEditProjectUrl] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Copy & Quick Verify helpers
  const [copiedInvoice, setCopiedInvoice] = useState<string | null>(null);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [expiringStale, setExpiringStale] = useState(false);
  const [proofZoomUrl, setProofZoomUrl] = useState<string | null>(null);

  // Initial Data Fetch
  const loadData = async () => {
    setIsLoading(true);
    try {
      const [ordersRes, customersRes, cfg] = await Promise.all([
        getOrders({ limit: 100 }),
        getCustomers(),
        getStoreConfig(),
      ]);

      if (ordersRes.success) setOrders(ordersRes.orders || []);
      if (customersRes.success) setCustomers(customersRes.customers || []);
      setStoreConfig(cfg);
    } catch (err) {
      toast.error("Gagal memuat data pesanan");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesStatus =
        orderStatusFilter === "all" ? true : o.status === orderStatusFilter;
      const q = orderSearch.toLowerCase().trim();
      if (!q) return matchesStatus;

      const matchesQuery =
        o.invoiceNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.includes(q) ||
        (o.customerEmail && o.customerEmail.toLowerCase().includes(q)) ||
        (o.referralCode && o.referralCode.toLowerCase().includes(q));

      return matchesStatus && matchesQuery;
    });
  }, [orders, orderStatusFilter, orderSearch]);

  // Filtered Customers
  const filteredCustomers = useMemo(() => {
    const q = customerSearch.toLowerCase().trim();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        (c.email && c.email.toLowerCase().includes(q)) ||
        (c.address && c.address.toLowerCase().includes(q))
    );
  }, [customers, customerSearch]);

  // Stats calculation
  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const pendingCount = orders.filter((o) => o.status === "pending").length;
    const completedCount = orders.filter((o) => o.status === "completed").length;

    let revenueIdr = 0;
    let revenueUsd = 0;
    orders.forEach((o) => {
      if (o.status !== "cancelled") {
        if (o.currency === "USD") {
          revenueUsd += o.totalAmount;
        } else {
          revenueIdr += o.totalAmount;
        }
      }
    });

    return { totalOrders, pendingCount, completedCount, revenueIdr, revenueUsd };
  }, [orders]);

  // Open Detail Modal
  const openDetailModal = (order: Order) => {
    setSelectedOrder(order);
    setEditStatus((order.status as OrderStatusType) || "pending");
    setEditAdminNotes(order.adminNotes || "");
    setEditProjectUrl(order.projectUrl || "");
    setDetailModalOpen(true);
  };

  // Save Order Status Update
  const handleSaveOrderStatus = async () => {
    if (!selectedOrder) return;
    setIsSaving(true);
    try {
      const res = await updateOrderStatus(
        selectedOrder.id,
        editStatus,
        editAdminNotes,
        editProjectUrl
      );
      if (res.success) {
        toast.success(res.message);
        setOrders((prev) =>
          prev.map((o) =>
            o.id === selectedOrder.id
              ? {
                ...o,
                status: editStatus,
                adminNotes: editAdminNotes,
                projectUrl: editProjectUrl,
                updatedAt: new Date(),
              }
              : o
          )
        );
        setSelectedOrder((prev) =>
          prev
            ? {
              ...prev,
              status: editStatus,
              adminNotes: editAdminNotes,
              projectUrl: editProjectUrl,
              updatedAt: new Date(),
            }
            : null
        );
        setDetailModalOpen(false);
      } else {
        toast.error(res.error || "Gagal memperbarui pesanan");
      }
    } catch {
      toast.error("Terjadi kesalahan saat menyimpan pesanan");
    } finally {
      setIsSaving(false);
    }
  };

  // Quick 1-click Verify Payment & Open WhatsApp Confirmation
  const handleQuickVerifyAndWa = async (order: Order) => {
    setVerifyingId(order.id);
    try {
      const res = await updateOrderStatus(order.id, "paid", order.adminNotes || undefined, order.projectUrl || undefined);
      if (res.success) {
        toast.success(`Pesanan ${order.invoiceNumber} ditandai Lunas! Membuka WhatsApp...`);
        setOrders((prev) =>
          prev.map((o) => (o.id === order.id ? { ...o, status: "paid", updatedAt: new Date() } : o))
        );
        const waUrl = buildFollowUpVerifiedUrl(order.customerPhone, order.invoiceNumber, order.customerName);
        window.open(waUrl, "_blank");
      } else {
        toast.error(res.error || "Gagal memverifikasi pembayaran");
      }
    } catch {
      toast.error("Terjadi kesalahan saat verifikasi pesanan");
    } finally {
      setVerifyingId(null);
    }
  };

  // Auto-cancel pending orders older than 24h without payment proof
  const handleExpireStale = async () => {
    setExpiringStale(true);
    try {
      const res = await expireStalePendingOrders(24);
      if (res.success) {
        toast.success(res.message);
        if (res.expiredCount > 0) {
          await loadData();
        }
      } else {
        toast.error(res.error || "Gagal membersihkan pesanan kedaluwarsa");
      }
    } catch {
      toast.error("Gagal memproses pembersihan pesanan");
    } finally {
      setExpiringStale(false);
    }
  };

  // Delete Order
  const handleDeleteOrder = async () => {
    if (!orderToDelete) return;
    startTransition(async () => {
      try {
        const res = await deleteOrder(orderToDelete.id);
        if (res.success) {
          toast.success(res.message);
          setOrders((prev) => prev.filter((o) => o.id !== orderToDelete.id));
          setDeleteAlertOpen(false);
          setOrderToDelete(null);
        } else {
          toast.error(res.error || "Gagal menghapus pesanan");
        }
      } catch {
        toast.error("Terjadi kesalahan saat menghapus");
      }
    });
  };

  // Copy to clipboard helper
  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedInvoice(id);
    toast.success("Disalin ke clipboard!");
    setTimeout(() => setCopiedInvoice(null), 2000);
  };

  // CSV Export for Orders
  const handleExportOrdersCsv = () => {
    if (!filteredOrders.length) {
      toast.error("Tidak ada data pesanan untuk diekspor");
      return;
    }

    const headers = [
      "Invoice",
      "Tanggal",
      "Nama Pelanggan",
      "No WhatsApp",
      "Email",
      "Alamat",
      "Total Nominal",
      "Mata Uang",
      "Metode Pembayaran",
      "Status",
      "Referral",
      "Daftar Produk",
      "Tautan Proyek",
      "Catatan Admin",
    ];

    const rows = filteredOrders.map((o) => {
      const itemsList = Array.isArray(o.items)
        ? o.items.map((it) => `${it.title} (${it.quantity}x)`).join(" ; ")
        : "";
      const dateStr = o.createdAt ? new Date(o.createdAt).toISOString() : "";

      return [
        `"${o.invoiceNumber}"`,
        `"${dateStr}"`,
        `"${o.customerName.replace(/"/g, '""')}"`,
        `"${o.customerPhone}"`,
        `"${(o.customerEmail || "").replace(/"/g, '""')}"`,
        `"${(o.customerAddress || "").replace(/"/g, '""')}"`,
        o.totalAmount,
        `"${o.currency}"`,
        `"${o.paymentMethod}"`,
        `"${o.status}"`,
        `"${o.referralCode || ""}"`,
        `"${itemsList.replace(/"/g, '""')}"`,
        `"${o.projectUrl || ""}"`,
        `"${(o.adminNotes || "").replace(/"/g, '""')}"`,
      ].join(",");
    });

    const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `laporan-pesanan-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Laporan pesanan CSV berhasil diunduh!");
  };

  // CSV Export for Customers
  const handleExportCustomersCsv = () => {
    if (!filteredCustomers.length) {
      toast.error("Tidak ada data pelanggan untuk diekspor");
      return;
    }

    const headers = [
      "Nama",
      "No WhatsApp",
      "Email",
      "Alamat",
      "Total Pesanan",
      "Total Belanja (LTV)",
      "Pesanan Terakhir",
      "Tag Pelanggan",
    ];

    const rows = filteredCustomers.map((c) => {
      const tagsList = Array.isArray(c.tags) ? c.tags.join(" ; ") : "";
      const lastDate = c.lastOrderAt ? new Date(c.lastOrderAt).toISOString() : "";

      return [
        `"${c.name.replace(/"/g, '""')}"`,
        `"${c.phone}"`,
        `"${(c.email || "").replace(/"/g, '""')}"`,
        `"${(c.address || "").replace(/"/g, '""')}"`,
        c.totalOrders,
        c.totalSpent,
        `"${lastDate}"`,
        `"${tagsList.replace(/"/g, '""')}"`,
      ].join(",");
    });

    const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `direktori-pelanggan-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Direktori pelanggan CSV berhasil diunduh!");
  };

  // Open Direct Promotional Chat
  const handleOpenPromoChat = (cust: Customer) => {
    const cleanPhone = normalizeWhatsAppPhone(cust.phone);
    const text = [
      `Halo kak ${cust.name || "Pelanggan"}, salam hangat dari Sigit Adi (https://sigitadi.id/)!`,
      "",
      "Terima kasih telah menjadi bagian dari pelanggan kami. Kami memiliki penawaran dan pembaruan produk terbaru yang mungkin menarik untuk Anda:",
      "https://sigitadi.id/toko",
      "",
      "Jika ada kebutuhan produk digital atau pengembangan proyek baru, kami siap membantu dengan senang hati!",
    ].join("\n");

    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold font-mono tracking-tight text-[var(--vt-ink)]">
              Kelola Pesanan &amp; Pelanggan
            </h1>
            <Badge variant="outline" className="text-xs font-mono">
              Store Hub
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-[var(--vt-ink-mute)] font-mono mt-1">
            Pencatatan transaksi terpusat, alur follow-up WhatsApp, tracking proyek FreelanceOps, dan direktori CRM pembeli.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadData}
            disabled={isLoading}
            className="h-9 font-mono text-xs gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
            <span>Muat Ulang</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExpireStale}
            disabled={expiringStale || isLoading}
            className="h-9 font-mono text-xs gap-1.5"
            title="Batalkan otomatis order pending >24 jam tanpa bukti bayar & kembalikan stok"
          >
            <Clock className={`h-3.5 w-3.5 ${expiringStale ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Bersihkan Kedaluwarsa</span>
            <span className="sm:hidden">Kedaluwarsa</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            asChild
            className="h-9 font-mono text-xs gap-1.5"
          >
            <Link href="/admin/products">
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Katalog Produk</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Metric Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <Card className="p-4 bg-[var(--vt-edge-lo-1)] border-[var(--vt-edge-lo-2)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-[var(--vt-ink-mute)] uppercase tracking-wider">
              Total Pesanan
            </span>
            <ShoppingBag className="h-4 w-4 text-[var(--vt-ink-mute)]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--vt-ink)] mt-2">
            {stats.totalOrders}
          </div>
          <p className="text-[10px] font-mono text-[var(--vt-ink-mute)] mt-1">
            Semua transaksi masuk
          </p>
        </Card>

        <Card className="p-4 bg-[var(--vt-edge-lo-1)] border-[var(--vt-edge-lo-2)] relative overflow-hidden">
          {stats.pendingCount > 0 && (
            <div className="absolute top-0 right-0 w-2 h-full bg-amber-500 animate-pulse" />
          )}
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-amber-600 dark:text-amber-400 font-bold uppercase tracking-wider">
              Menunggu Follow-up
            </span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-800 dark:text-amber-300 mt-2">
            {stats.pendingCount}
          </div>
          <p className="text-[10px] font-mono text-[var(--vt-ink-mute)] mt-1">
            Perlu konfirmasi pembayaran
          </p>
        </Card>

        <Card className="p-4 bg-[var(--vt-edge-lo-1)] border-[var(--vt-edge-lo-2)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-emerald-800 dark:text-emerald-300 font-bold uppercase tracking-wider">
              Pesanan Selesai
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-800 dark:text-emerald-300 mt-2">
            {stats.completedCount}
          </div>
          <p className="text-[10px] font-mono text-[var(--vt-ink-mute)] mt-1">
            Produk atau jasa tuntas
          </p>
        </Card>

        <Card className="p-4 bg-[var(--vt-edge-lo-1)] border-[var(--vt-edge-lo-2)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-[var(--vt-ink-mute)] uppercase tracking-wider">
              Total Omzet
            </span>
            <DollarSign className="h-4 w-4 text-primary" />
          </div>
          <div className="text-base sm:text-lg font-bold font-mono text-[var(--vt-ink)] mt-2 truncate">
            {formatIdr(stats.revenueIdr)}
          </div>
          {stats.revenueUsd > 0 && (
            <div className="text-xs font-mono text-emerald-800 dark:text-emerald-300 font-semibold mt-0.5">
              + {formatUsd(stats.revenueUsd)}
            </div>
          )}
          <p className="text-[10px] font-mono text-[var(--vt-ink-mute)] mt-1">
            Di luar pesanan dibatalkan
          </p>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="orders" className="space-y-4">
        <TabsList className="grid grid-cols-2 max-w-md h-10 bg-[var(--vt-edge-lo-1)] border border-[var(--vt-edge-lo-2)]">
          <TabsTrigger value="orders" className="font-mono text-xs font-bold gap-2">
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Daftar Pesanan ({orders.length})</span>
          </TabsTrigger>
          <TabsTrigger value="customers" className="font-mono text-xs font-bold gap-2">
            <User className="h-3.5 w-3.5" />
            <span>Direktori Pelanggan ({customers.length})</span>
          </TabsTrigger>
        </TabsList>

        {/* ======================================================== */}
        {/* TAB 1: KELOLA PESANAN */}
        {/* ======================================================== */}
        <TabsContent value="orders" className="space-y-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {/* Filter Bar & Export */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-3 bg-[var(--vt-edge-lo-1)] border border-[var(--vt-edge-lo-2)] rounded-xs">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar whitespace-nowrap pb-1 md:pb-0">
              <Button
                variant={orderStatusFilter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setOrderStatusFilter("all")}
                className="h-8 text-xs font-mono px-2.5 shrink-0"
              >
                Semua
              </Button>
              <Button
                variant={orderStatusFilter === "pending" ? "default" : "outline"}
                size="sm"
                onClick={() => setOrderStatusFilter("pending")}
                className={`h-8 text-xs font-mono px-2.5 shrink-0 ${orderStatusFilter !== "pending" && stats.pendingCount > 0
                  ? "text-amber-600 dark:text-amber-400 border-amber-500/40"
                  : ""
                  }`}
              >
                Pending
              </Button>
              <Button
                variant={orderStatusFilter === "paid" ? "default" : "outline"}
                size="sm"
                onClick={() => setOrderStatusFilter("paid")}
                className="h-8 text-xs font-mono px-2.5 shrink-0"
              >
                Dibayar
              </Button>
              <Button
                variant={orderStatusFilter === "processing" ? "default" : "outline"}
                size="sm"
                onClick={() => setOrderStatusFilter("processing")}
                className="h-8 text-xs font-mono px-2.5 shrink-0"
              >
                Proses
              </Button>
              <Button
                variant={orderStatusFilter === "completed" ? "default" : "outline"}
                size="sm"
                onClick={() => setOrderStatusFilter("completed")}
                className="h-8 text-xs font-mono px-2.5 shrink-0"
              >
                Selesai
              </Button>
              <Button
                variant={orderStatusFilter === "cancelled" ? "default" : "outline"}
                size="sm"
                onClick={() => setOrderStatusFilter("cancelled")}
                className="h-8 text-xs font-mono px-2.5 shrink-0"
              >
                Batal
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--vt-ink-mute)]" />
                <Input
                  type="text"
                  placeholder="Cari..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="pl-8 h-8 text-xs font-mono bg-background"
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportOrdersCsv}
                className="h-8 text-xs font-mono gap-1.5 shrink-0"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
                <span className="hidden sm:inline">Ekspor CSV</span>
              </Button>
            </div>
          </div>

          {/* Orders Container: Mobile Cards (<md) + Desktop Table (>=md) */}
          <div className="border border-[var(--vt-edge-lo-2)] rounded-xs bg-[var(--vt-edge-lo-1)] overflow-hidden">
            {/* Mobile Cards View (<md) */}
            <div className="md:hidden divide-y divide-[var(--vt-edge-lo-2)]">
              {isLoading ? (
                <div className="text-center py-12 text-xs font-mono text-[var(--vt-ink-mute)]">
                  <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2 text-primary" />
                  Memuat data pesanan...
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="text-center py-12 text-xs font-mono text-[var(--vt-ink-mute)]">
                  <ShoppingBag className="h-8 w-8 mx-auto mb-2 opacity-30" />
                  Tidak ada pesanan yang sesuai.
                </div>
              ) : (
                filteredOrders.map((order) => {
                  const statusCfg = STATUS_CONFIG[order.status as OrderStatusType] || STATUS_CONFIG.pending;
                  const StatusIcon = statusCfg.icon;
                  const formattedDate = order.createdAt
                    ? new Date(order.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                    : "-";
                  const itemsList = Array.isArray(order.items) ? order.items : [];
                  const totalFormatted = renderOrderAmount(order.totalAmount, order.currency);
                  const bankSnippet = storeConfig?.bankAccounts?.map((b) => `• ${b.bankName}: ${b.accountNumber}`).join("\n") || "";

                  return (
                    <div key={`m-${order.id}`} className="p-3 bg-[var(--vt-card)] space-y-2.5 font-mono text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-primary">{order.invoiceNumber}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(order.invoiceNumber, order.id)}
                            className="text-[var(--vt-ink-mute)] hover:text-[var(--vt-ink)] p-0.5"
                          >
                            {copiedInvoice === order.id ? (
                              <Check className="h-3 w-3 text-emerald-500" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </button>
                        </div>
                        <Badge
                          variant="outline"
                          className={cn("text-[9px] h-4.5 px-1.5 font-bold uppercase gap-1", statusCfg.badgeClass)}
                        >
                          <StatusIcon className="h-2.5 w-2.5" />
                          <span>{statusCfg.label}</span>
                        </Badge>
                      </div>

                      <div className="space-y-1 text-[11px]">
                        <div className="flex justify-between items-center">
                          <span className="text-[var(--vt-ink-mute)]">Pelanggan:</span>
                          <span className="font-bold text-[var(--vt-ink)]">{order.customerName}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[var(--vt-ink-mute)]">WhatsApp:</span>
                          <a
                            href={`https://wa.me/${normalizeWhatsAppPhone(order.customerPhone)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-600 font-bold hover:underline"
                          >
                            {order.customerPhone}
                          </a>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[var(--vt-ink-mute)]">Total:</span>
                          <span className="font-bold text-emerald-600 dark:text-emerald-400 text-xs">{totalFormatted}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[var(--vt-ink-mute)]">Waktu:</span>
                          <span className="text-muted-foreground">{formattedDate}</span>
                        </div>
                      </div>

                      <div className="p-2 rounded bg-muted/40 text-[10px] space-y-0.5">
                        <span className="text-muted-foreground block font-bold">Produk:</span>
                        {itemsList.map((it, idx) => (
                          <div key={idx} className="truncate text-[var(--vt-ink)]">
                            • {it.title} (x{it.quantity})
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-border/50">
                        {order.status === "pending" && order.paymentProofUrl && (
                          <Button
                            size="sm"
                            onClick={() => handleQuickVerifyAndWa(order)}
                            disabled={verifyingId === order.id}
                            className="w-full min-h-[44px] h-9 text-xs font-mono gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                          >
                            <ShieldCheck className="h-3.5 w-3.5" />
                            <span>
                              {verifyingId === order.id ? "Memverifikasi..." : "Verifikasi Lunas & Kirim WA"}
                            </span>
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openDetailModal(order)}
                          className="flex-1 min-h-[44px] h-9 sm:h-7 text-xs font-mono gap-1"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Detail</span>
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex-1 h-9 sm:h-7 text-xs font-mono gap-1 text-emerald-800 dark:text-emerald-300 font-semibold"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              <span>Follow Up WA</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 font-mono text-xs">
                            <DropdownMenuLabel className="text-[11px] text-[var(--vt-ink-mute)]">
                              Template Follow-Up ({order.customerName})
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => {
                                const url = buildFollowUpPaymentUrl(order.customerPhone, order.invoiceNumber, order.customerName, totalFormatted, bankSnippet);
                                window.open(url, "_blank");
                              }}
                              className="gap-2 cursor-pointer"
                            >
                              <Clock className="h-3.5 w-3.5 text-amber-500" />
                              <span>Ingatkan Pembayaran</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => {
                                const url = buildFollowUpVerifiedUrl(order.customerPhone, order.invoiceNumber, order.customerName);
                                window.open(url, "_blank");
                              }}
                              className="gap-2 cursor-pointer"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 text-blue-500" />
                              <span>Konfirmasi Diterima</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => {
                                const accessUrl = `${window.location.origin}/order/${order.invoiceNumber}`;
                                const url = buildFollowUpDeliveryUrl(order.customerPhone, order.invoiceNumber, order.customerName, accessUrl);
                                window.open(url, "_blank");
                              }}
                              className="gap-2 cursor-pointer"
                            >
                              <Truck className="h-3.5 w-3.5 text-indigo-500" />
                              <span>Kirim Akses / Produk</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Desktop Table View (>=md) */}
            <div className="hidden md:block overflow-x-auto">
              <Table>
                <TableHeader className="bg-[var(--vt-edge-hi-2)]">
                  <TableRow>
                    <TableHead className="font-mono text-xs w-[150px]">Invoice</TableHead>
                    <TableHead className="font-mono text-xs w-[140px]">Waktu</TableHead>
                    <TableHead className="font-mono text-xs">Pelanggan</TableHead>
                    <TableHead className="font-mono text-xs">Produk Dipesan</TableHead>
                    <TableHead className="font-mono text-xs text-right">Total &amp; Metode</TableHead>
                    <TableHead className="font-mono text-xs text-center w-[110px]">Status</TableHead>
                    <TableHead className="font-mono text-xs text-right w-[150px]">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12 text-xs font-mono text-[var(--vt-ink-mute)]">
                        <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2 text-primary" />
                        Memuat data pesanan...
                      </TableCell>
                    </TableRow>
                  ) : filteredOrders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12 text-xs font-mono text-[var(--vt-ink-mute)]">
                        <ShoppingBag className="h-8 w-8 mx-auto mb-2 opacity-30" />
                        Tidak ada pesanan yang sesuai dengan filter atau kata kunci.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredOrders.map((order) => {
                      const statusCfg =
                        STATUS_CONFIG[order.status as OrderStatusType] || STATUS_CONFIG.pending;
                      const StatusIcon = statusCfg.icon;
                      const formattedDate = order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                        : "-";

                      const itemsList = Array.isArray(order.items) ? order.items : [];
                      const totalFormatted = renderOrderAmount(order.totalAmount, order.currency);

                      // Bank info for follow-up reminder
                      const bankSnippet =
                        storeConfig?.bankAccounts && storeConfig.bankAccounts.length > 0
                          ? storeConfig.bankAccounts
                            .map(
                              (b) => `• ${b.bankName}: ${b.accountNumber} a.n. ${b.accountHolder}`
                            )
                            .join("\n")
                          : "";

                      return (
                        <TableRow key={order.id} className="hover:bg-[var(--vt-edge-hi-1)]">
                          {/* Invoice Number */}
                          <TableCell className="font-mono text-xs font-bold">
                            <div className="flex items-center gap-1.5">
                              <span className="text-primary">{order.invoiceNumber}</span>
                              <button
                                type="button"
                                onClick={() => handleCopy(order.invoiceNumber, order.id)}
                                className="text-[var(--vt-ink-mute)] hover:text-[var(--vt-ink)] p-0.5"
                                title="Salin Invoice"
                              >
                                {copiedInvoice === order.id ? (
                                  <Check className="h-3 w-3 text-emerald-500" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                              </button>
                            </div>
                            <div className="mt-1">
                              <Link
                                href={`/order/${order.invoiceNumber}`}
                                target="_blank"
                                className="text-[10px] text-[var(--vt-ink-mute)] hover:underline flex items-center gap-0.5"
                              >
                                <span>Lihat Faktur</span>
                                <ArrowUpRight className="h-2.5 w-2.5" />
                              </Link>
                            </div>
                          </TableCell>

                          {/* Created Date */}
                          <TableCell className="font-mono text-[11px] text-[var(--vt-ink-mute)] whitespace-nowrap">
                            {formattedDate}
                          </TableCell>

                          {/* Customer Info */}
                          <TableCell>
                            <div className="font-mono text-xs font-bold text-[var(--vt-ink)]">
                              {order.customerName}
                            </div>
                            <div className="flex items-center gap-1 text-[11px] font-mono text-[var(--vt-ink-mute)] mt-0.5">
                              <a
                                href={`https://wa.me/${normalizeWhatsAppPhone(order.customerPhone)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5"
                              >
                                <Phone className="h-2.5 w-2.5" />
                                <span>{order.customerPhone}</span>
                              </a>
                            </div>
                            {order.customerEmail && (
                              <div className="text-[10px] font-mono text-[var(--vt-ink-mute)] truncate max-w-[150px]">
                                {order.customerEmail}
                              </div>
                            )}
                            {order.referralCode && (
                              <Badge
                                variant="outline"
                                className="text-[9px] h-3.5 px-1 font-mono text-purple-600 dark:text-purple-400 border-purple-500/30 mt-1"
                              >
                                Ref: {order.referralCode}
                              </Badge>
                            )}
                          </TableCell>

                          {/* Items List */}
                          <TableCell>
                            <div className="space-y-1 max-w-[220px]">
                              {itemsList.slice(0, 2).map((it, idx) => (
                                <div
                                  key={idx}
                                  className="text-xs font-mono truncate text-[var(--vt-ink)]"
                                >
                                  • {it.title}{" "}
                                  <span className="text-[var(--vt-ink-mute)] text-[11px]">
                                    (x{it.quantity})
                                  </span>
                                </div>
                              ))}
                              {itemsList.length > 2 && (
                                <div className="text-[10px] font-mono text-[var(--vt-ink-mute)] italic">
                                  +{itemsList.length - 2} produk lainnya...
                                </div>
                              )}
                            </div>
                          </TableCell>

                          {/* Total & Payment Method */}
                          <TableCell className="text-right">
                            <div className="font-mono text-xs font-bold text-[var(--vt-ink)]">
                              {totalFormatted}
                            </div>
                            <div className="text-[10px] font-mono text-[var(--vt-ink-mute)] mt-0.5">
                              {PAYMENT_METHOD_LABELS[order.paymentMethod] || order.paymentMethod}
                            </div>
                            {order.paymentProofUrl && (
                              <button
                                type="button"
                                onClick={() => setProofZoomUrl(order.paymentProofUrl)}
                                className="mt-1 inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30 hover:bg-blue-500/25 cursor-pointer"
                                title="Klik untuk pratinjau bukti bayar"
                              >
                                <ZoomIn className="h-2.5 w-2.5" />
                                <span>Bukti Bayar</span>
                              </button>
                            )}
                          </TableCell>

                          {/* Status Badge */}
                          <TableCell className="text-center">
                            <Badge
                              variant="outline"
                              className={`text-[10px] font-mono font-bold px-2 py-0.5 gap-1 ${statusCfg.badgeClass}`}
                            >
                              <StatusIcon className="h-3 w-3" />
                              <span>{statusCfg.label}</span>
                            </Badge>
                          </TableCell>

                          {/* Actions */}
                          <TableCell className="text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1">
                              {order.status === "pending" && order.paymentProofUrl && (
                                <Button
                                  size="sm"
                                  onClick={() => handleQuickVerifyAndWa(order)}
                                  disabled={verifyingId === order.id}
                                  className="h-9 sm:h-7 px-2 text-[11px] font-mono gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                                  title="Verifikasi Lunas 1-Klik & Buka Template WA"
                                >
                                  <ShieldCheck className="h-3.5 w-3.5" />
                                  <span className="hidden 2xl:inline">Verifikasi &amp; WA</span>
                                </Button>
                              )}
                              {/* Open Detail Modal */}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => openDetailModal(order)}
                                className="h-9 sm:h-7 px-2.5 sm:px-2 text-xs font-mono gap-1"
                                title="Lihat Detail & Perbarui Status"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                <span className="hidden xl:inline">Detail</span>
                              </Button>

                              {/* Follow-up WhatsApp Dropdown */}
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-9 sm:h-7 px-2.5 sm:px-2 text-xs font-mono gap-1 text-emerald-800 dark:text-emerald-300 font-semibold hover:text-emerald-900"
                                    title="Follow-Up WhatsApp"
                                  >
                                    <MessageCircle className="h-3.5 w-3.5" />
                                    <span className="hidden xl:inline">WA</span>
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56 font-mono text-xs">
                                  <DropdownMenuLabel className="text-[11px] text-[var(--vt-ink-mute)]">
                                    Template Follow-Up ({order.customerName})
                                  </DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    onClick={() => {
                                      const url = buildFollowUpPaymentUrl(
                                        order.customerPhone,
                                        order.invoiceNumber,
                                        order.customerName,
                                        totalFormatted,
                                        bankSnippet
                                      );
                                      window.open(url, "_blank");
                                    }}
                                    className="gap-2 cursor-pointer"
                                  >
                                    <Clock className="h-3.5 w-3.5 text-amber-500" />
                                    <span>Ingatkan Pembayaran</span>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => {
                                      const url = buildFollowUpVerifiedUrl(
                                        order.customerPhone,
                                        order.invoiceNumber,
                                        order.customerName
                                      );
                                      window.open(url, "_blank");
                                    }}
                                    className="gap-2 cursor-pointer"
                                  >
                                    <CheckCircle2 className="h-3.5 w-3.5 text-blue-500" />
                                    <span>Konfirmasi Diterima</span>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => {
                                      const accessUrl = `${window.location.origin}/order/${order.invoiceNumber}`;
                                      const url = buildFollowUpDeliveryUrl(
                                        order.customerPhone,
                                        order.invoiceNumber,
                                        order.customerName,
                                        accessUrl
                                      );
                                      window.open(url, "_blank");
                                    }}
                                    className="gap-2 cursor-pointer"
                                  >
                                    <Truck className="h-3.5 w-3.5 text-indigo-500" />
                                    <span>Kirim Akses / Produk</span>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => {
                                      const proj =
                                        order.projectUrl || "https://freelanceops.sigitadi.id/";
                                      const url = buildFollowUpFreelanceOpsUrl(
                                        order.customerPhone,
                                        order.invoiceNumber,
                                        order.customerName,
                                        proj
                                      );
                                      window.open(url, "_blank");
                                    }}
                                    className="gap-2 cursor-pointer"
                                  >
                                    <Briefcase className="h-3.5 w-3.5 text-primary" />
                                    <span>Undang FreelanceOps</span>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => {
                                      const url = buildFollowUpCompletionUrl(
                                        order.customerPhone,
                                        order.invoiceNumber,
                                        order.customerName
                                      );
                                      window.open(url, "_blank");
                                    }}
                                    className="gap-2 cursor-pointer"
                                  >
                                    <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                                    <span>Terima Kasih &amp; Selesai</span>
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>

                              {/* Delete Order Button */}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setOrderToDelete(order);
                                  setDeleteAlertOpen(true);
                                }}
                                className="h-9 w-9 sm:h-7 sm:w-7 p-0 text-[var(--vt-ink-mute)] hover:text-rose-600"
                                title="Hapus Pesanan"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>

        {/* ======================================================== */}
        {/* TAB 2: DIREKTORI PELANGGAN (CRM RETENSI & PROMO) */}
        {/* ======================================================== */}
        <TabsContent value="customers" className="space-y-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <CustomersDirectoryTab
            customers={filteredCustomers}
            isLoading={isLoading}
            search={customerSearch}
            onSearchChange={setCustomerSearch}
            onExportCsv={handleExportCustomersCsv}
            onOpenPromoChat={handleOpenPromoChat}
          />
        </TabsContent>
      </Tabs>

      <OrderDetailDialog
        selectedOrder={selectedOrder}
        detailModalOpen={detailModalOpen}
        onDetailModalOpenChange={setDetailModalOpen}
        editStatus={editStatus}
        onEditStatusChange={setEditStatus}
        editProjectUrl={editProjectUrl}
        onEditProjectUrlChange={setEditProjectUrl}
        editAdminNotes={editAdminNotes}
        onEditAdminNotesChange={setEditAdminNotes}
        isSaving={isSaving}
        onSaveOrderStatus={handleSaveOrderStatus}
        proofZoomUrl={proofZoomUrl}
        onProofZoomUrlChange={setProofZoomUrl}
      />

      {/* ======================================================== */}
      {/* DELETE ORDER ALERT DIALOG */}
      {/* ======================================================== */}
      <AlertDialog open={deleteAlertOpen} onOpenChange={setDeleteAlertOpen}>
        <AlertDialogContent className="font-mono text-xs">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base font-bold font-mono flex items-center gap-2 text-rose-600">
              <AlertTriangle className="h-4 w-4" />
              <span>Hapus Pesanan Ini?</span>
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs font-mono text-[var(--vt-ink-mute)]">
              Pesanan invoice <strong className="text-[var(--vt-ink)]">{orderToDelete?.invoiceNumber}</strong> atas nama{" "}
              <strong className="text-[var(--vt-ink)]">{orderToDelete?.customerName}</strong> akan dihapus permanen dari sistem.
              Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="font-mono text-xs">Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteOrder}
              disabled={isPending}
              className="bg-rose-600 hover:bg-rose-700 text-white font-mono text-xs gap-1.5"
            >
              {isPending ? (
                <span>Menghapus...</span>
              ) : (
                <>
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Ya, Hapus Pesanan</span>
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
