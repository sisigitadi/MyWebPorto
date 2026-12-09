import type { ComponentType } from "react";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Truck,
  XCircle,
} from "lucide-react";
import { formatIdr, formatUsd } from "@/lib/whatsapp-order";

export type OrderStatusType = "pending" | "paid" | "processing" | "completed" | "cancelled";

export const STATUS_CONFIG: Record<
  OrderStatusType,
  { label: string; badgeClass: string; icon: ComponentType<{ className?: string }> }
> = {
  pending: {
    label: "Menunggu",
    badgeClass: "bg-amber-500/15 text-amber-800 dark:text-amber-300 font-semibold border-amber-500/40",
    icon: Clock,
  },
  paid: {
    label: "Dibayar",
    badgeClass: "bg-blue-500/15 text-blue-800 dark:text-blue-300 font-semibold border-blue-500/40",
    icon: CreditCard,
  },
  processing: {
    label: "Diproses",
    badgeClass: "bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 font-semibold border-indigo-500/40",
    icon: Truck,
  },
  completed: {
    label: "Selesai",
    badgeClass: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-semibold border-emerald-500/40",
    icon: CheckCircle2,
  },
  cancelled: {
    label: "Dibatalkan",
    badgeClass: "bg-rose-500/15 text-rose-800 dark:text-rose-300 font-semibold border-rose-500/40",
    icon: XCircle,
  },
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  qris: "QRIS Barcode",
  bank: "Transfer Bank",
  wa_direct: "WhatsApp Direct",
  paypal: "PayPal",
  wise: "Wise",
  freelanceops: "FreelanceOps Jasa",
};

/** Format order currency amounts consistently in IDR or USD. */
export function renderOrderAmount(amount: number, currency: string): string {
  return currency === "USD" ? formatUsd(amount) : formatIdr(amount);
}
