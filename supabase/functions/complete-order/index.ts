// complete-order/index.ts

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")! // MUST BE SERVICE KEY
    );

    const { orderId, vendorId } = await req.json();

    if (!orderId || !vendorId) {
      return new Response(JSON.stringify({ success: false, error: "Missing orderId or vendorId" }), {
        status: 400,
      });
    }

    // 🔍 Find order by pickup_code + vendor
    const { data: order, error: findError } = await supabase
      .from("orders")
      .select("id, vendor_id, status, pickup_code")
      .eq("pickup_code", orderId)
      .eq("vendor_id", vendorId)
      .single();

    if (findError || !order) {
      return new Response(
        JSON.stringify({ success: false, error: "Order not found or not assigned to vendor" }),
        { status: 404 }
      );
    }

    // ❗ Only allow completing READY orders
    if (order.status !== "ready") {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Order must be READY before completion",
        }),
        { status: 400 }
      );
    }

    // ✅ Mark order as completed
    const { error: updateError } = await supabase
      .from("orders")
      .update({ status: "completed" })
      .eq("id", order.id);

    if (updateError) {
      return new Response(
        JSON.stringify({ success: false, error: updateError.message }),
        { status: 400 }
      );
    }

    return new Response(JSON.stringify({ success: true }), { status: 200 });

  } catch (err) {
    return new Response(JSON.stringify({ success: false, error: err.message }), {
      status: 500,
    });
  }
});
