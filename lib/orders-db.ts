import { createClient } from "./supabase/client";
import { isSupabaseConfigured } from "./supabase/config";
import type { Order, OrderItem, OrderStatus } from "./types";
import {
  DEFAULT_WHATSAPP_GREETING,
  DEFAULT_WHATSAPP_SHIPPING_NOTE,
} from "./whatsapp";

interface DbOrderRow {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  customer_pincode: string;
  customer_note: string | null;
  items: Array<{
    product_id?: string;
    productId?: string;
    product_name?: string;
    productName?: string;
    size: string;
    colour?: string;
    quantity: number;
    unit_price_paise?: number;
    unitPricePaise?: number;
    image_url?: string;
    imageUrl?: string;
  }>;
  total_paise: number;
  status: OrderStatus;
  stock_deducted: boolean;
  internal_notes: string | null;
  tracking_number: string | null;
  courier: string | null;
  created_at: string;
  updated_at?: string;
}

function mapDbOrder(row: DbOrderRow): Order {
  const items: OrderItem[] = Array.isArray(row.items)
    ? row.items.map((it) => ({
        productId: it.product_id ?? it.productId ?? "",
        productName: it.product_name ?? it.productName ?? "Item",
        size: it.size ?? "",
        colour: it.colour ?? "",
        quantity: Number(it.quantity) || 1,
        unitPricePaise: Number(it.unit_price_paise ?? it.unitPricePaise) || 0,
        imageUrl: it.image_url ?? it.imageUrl,
      }))
    : [];

  return {
    id: row.id,
    orderNumber: row.order_number,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerAddress: row.customer_address,
    customerPincode: row.customer_pincode,
    customerNote: row.customer_note ?? undefined,
    status: row.status,
    stockDeducted: Boolean(row.stock_deducted),
    totalPaise: Number(row.total_paise) || 0,
    internalNotes: row.internal_notes ?? undefined,
    trackingNumber: row.tracking_number ?? undefined,
    courier: row.courier ?? undefined,
    items,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function isOrdersDatabaseReady(): boolean {
  return isSupabaseConfigured();
}

/**
 * Inserts a new WhatsApp checkout order into Supabase using the public
 * INSERT-only RPC `place_whatsapp_order` (never exposes public SELECT on orders).
 */
export async function createOrderInSupabase(input: {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  customerPincode: string;
  customerNote?: string;
  items: OrderItem[];
  totalPaise: number;
}): Promise<{ id: string; orderNumber: string }> {
  const supabase = createClient();
  if (!supabase) {
    throw new Error(
      "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to save orders."
    );
  }

  const serializedItems = input.items.map((item) => ({
    product_id: item.productId,
    product_name: item.productName,
    image_url: item.imageUrl ?? "",
    size: item.size,
    colour: item.colour,
    quantity: item.quantity,
    unit_price_paise: item.unitPricePaise,
  }));

  const { data, error } = await supabase.rpc("place_whatsapp_order", {
    p_customer_name: input.customerName.trim(),
    p_customer_phone: input.customerPhone.replace(/\D/g, "").slice(-10),
    p_customer_address: input.customerAddress.trim(),
    p_customer_pincode: input.customerPincode.replace(/\D/g, "").slice(0, 6),
    p_customer_note: input.customerNote?.trim() || null,
    p_items: serializedItems,
    p_total_paise: Math.max(0, Math.round(input.totalPaise)),
  });

  if (error || !data) {
    throw new Error(error?.message || "Could not save your order. Please try again.");
  }

  const res = data as { id: string; order_number: string };
  return { id: res.id, orderNumber: res.order_number };
}

/** Admin-only fetch of all orders (enforced by Supabase RLS). */
export async function fetchOrdersFromSupabase(): Promise<Order[]> {
  const supabase = createClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }
  return ((data ?? []) as DbOrderRow[]).map(mapDbOrder);
}

/**
 * Admin-only atomic status change via `admin_set_order_status` RPC.
 * Deducts variant stock ONLY when moving into `payment_received` (once).
 * Restores variant stock ONLY when cancelling an order that already had stock deducted.
 */
export async function updateOrderStatusInSupabase(
  orderId: string,
  newStatus: OrderStatus
): Promise<Order> {
  const supabase = createClient();
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const { data, error } = await supabase.rpc("admin_set_order_status", {
    p_order_id: orderId,
    p_new_status: newStatus,
  });

  if (error || !data) {
    throw new Error(error?.message || "Could not update order status.");
  }
  return mapDbOrder(data as DbOrderRow);
}

export async function updateOrderMetaInSupabase(
  orderId: string,
  patch: { internalNotes?: string; trackingNumber?: string; courier?: string }
): Promise<Order> {
  const supabase = createClient();
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const dbPatch: Record<string, string | null> = {
    updated_at: new Date().toISOString(),
  };
  if (patch.internalNotes !== undefined) dbPatch.internal_notes = patch.internalNotes || null;
  if (patch.trackingNumber !== undefined) dbPatch.tracking_number = patch.trackingNumber || null;
  if (patch.courier !== undefined) dbPatch.courier = patch.courier || null;

  const { data, error } = await supabase
    .from("orders")
    .update(dbPatch)
    .eq("id", orderId)
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Could not update order details.");
  }
  return mapDbOrder(data as DbOrderRow);
}

export async function deleteOrderInSupabase(orderId: string): Promise<void> {
  const supabase = createClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  const { error } = await supabase.from("orders").delete().eq("id", orderId);
  if (error) throw new Error(error.message);
}

export async function fetchWhatsAppSettingsFromSupabase(): Promise<{
  whatsappGreeting: string;
  whatsappShippingNote: string;
}> {
  const fallback = {
    whatsappGreeting: DEFAULT_WHATSAPP_GREETING,
    whatsappShippingNote: DEFAULT_WHATSAPP_SHIPPING_NOTE,
  };

  const supabase = createClient();
  if (!supabase) return fallback;

  const { data, error } = await supabase
    .from("site_settings")
    .select("key, value")
    .in("key", ["whatsapp_greeting", "whatsapp_shipping_note"]);

  if (error || !data) return fallback;

  const map = new Map<string, string>();
  for (const row of data as Array<{ key: string; value: unknown }>) {
    if (typeof row.value === "string") map.set(row.key, row.value);
  }

  return {
    whatsappGreeting: map.get("whatsapp_greeting") || fallback.whatsappGreeting,
    whatsappShippingNote: map.get("whatsapp_shipping_note") || fallback.whatsappShippingNote,
  };
}

export async function saveWhatsAppSettingsToSupabase(settings: {
  whatsappGreeting: string;
  whatsappShippingNote: string;
}): Promise<void> {
  const supabase = createClient();
  if (!supabase) return;

  const rows = [
    { key: "whatsapp_greeting", value: settings.whatsappGreeting.trim(), updated_at: new Date().toISOString() },
    { key: "whatsapp_shipping_note", value: settings.whatsappShippingNote.trim(), updated_at: new Date().toISOString() },
  ];

  const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });
  if (error) throw new Error(error.message);
}
