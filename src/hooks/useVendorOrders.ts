import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const useVendorOrders = (vendorId: string, canteenId: string) => {
  const [orders, setOrders] = useState<any[]>([]);

  // -------------------------------
  // REALTIME LISTENER
  // -------------------------------
  useEffect(() => {
    if (!vendorId) return;

    const channel = supabase
      .channel("vendor-orders")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
          filter: `vendor_id=eq.${vendorId}`,
        },
        () => fetchVendorOrders()
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [vendorId]);

  // -------------------------------
  // LOAD ORDERS
  // -------------------------------
  const fetchVendorOrders = async () => {
    const { data, error } = await supabase
      .from("orders")
      .select(`
        id,
        vendor_id,
        student_id,
        canteen_id,
        status,
        total_amount,
        pickup_code,
        created_at,

        student:profiles!orders_student_id_fkey ( name ),
        vendor:profiles!orders_vendor_id_fkey ( name ),

        order_items (
          quantity,
          menu_items ( name )
        )
      `)
      .eq("vendor_id", vendorId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      toast.error("Failed to load orders");
      return;
    }

    setOrders(data || []);
  };

  // -------------------------------
  // MARK READY
  // -------------------------------
  const markReady = async (orderId: string) => {
    const { error } = await supabase
      .from("orders")
      .update({ status: "ready" })
      .eq("id", orderId)
      .eq("vendor_id", vendorId);

    if (error) {
      toast.error("Failed to mark ready");
      return;
    }

    toast.success("Order marked as Ready");
    fetchVendorOrders();
  };

// -------------------------------
// COMPLETE ORDER USING PICKUP CODE
// -------------------------------
const completeOrder = async (pickupCode: string) => {
  // ✅ FIX 3: trim pickup code (mobile keyboards issue)
  pickupCode = pickupCode.trim();

  alert("PickupCode = " + pickupCode);

  if (!pickupCode) {
    toast.error("Pickup Code cannot be empty");
    return;
  }

  // ✅ FIX 2: ensure session exists (mobile auth issue)
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    toast.error("Session expired. Please login again.");
    return;
  }

  const response = await fetch(
    "https://erlsfpqmtzbcpcjhroop.supabase.co/functions/v1/complete-order",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        pickupCode,
        vendorId,
      }),
    }
  );

  const result = await response.json();

  if (result.success) {
    toast.success("Order completed!");
    fetchVendorOrders();
  } else {
    toast.error(result.error || "Failed to complete order");
  }
};



  useEffect(() => {
    if (vendorId) fetchVendorOrders();
  }, [vendorId]);

  return {
    orders,
    fetchVendorOrders,
    markReady,
    completeOrder,
  };
};
