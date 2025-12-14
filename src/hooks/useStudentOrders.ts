import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

/**
 * Hook for student-side order handling:
 * 1. Listen for order status updates (READY notification)
 * 2. Create an order and return the Order ID (shown only to student)
 */

export const useStudentOrders = (studentId: string) => {

  //
  // 🔔 1. REAL‑TIME LISTENER FOR STUDENT ORDER UPDATES
  //
  useEffect(() => {
    if (!studentId) return;

    const channel = supabase
      .channel("student-orders")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: `student_id=eq.${studentId}`,
        },
        (payload) => {
          if (payload.new?.status === "ready") {
            toast.success("🍱 Your food is ready!");
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [studentId]);

  //
  // 🆕 2. CREATE ORDER → RETURN ORDER ID TO STUDENT
  //
  const createOrder = async (orderPayload: any) => {
    const { data, error } = await supabase
      .from("orders")
      .insert(orderPayload)
      .select("id")   // important: return order ID
      .single();

    if (error) {
      toast.error("Failed to place order");
      throw error;
    }

    // Show order ID to student
    toast.success(`Order placed! Your Order ID: ${data.id}`);

    return data.id; // student dashboard will display this
  };

  return {
    createOrder,
  };
};
