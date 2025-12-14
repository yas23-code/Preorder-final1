import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useVendorOrders } from "@/hooks/useVendorOrders";
import {
  UtensilsCrossed,
  LogOut,
  CheckCircle2,
  Clock,
  Plus,
  Package,
} from "lucide-react";
import { Input } from "@/components/ui/input";

const VendorDashboard = () => {
  const { user, userRole, signOut, loading: authLoading } = useAuth();
  const [canteen, setCanteen] = useState<any>(null);
  const [pickupInput, setPickupInput] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  // Load vendor's canteen
  useEffect(() => {
    if (!user || userRole !== "vendor") return;

    const load = async () => {
      const { data } = await supabase
        .from("canteens")
        .select("*")
        .eq("vendor_id", user.id)
        .maybeSingle();

      if (!data) return navigate("/vendor/register");

      setCanteen(data);
    };

    load();
  }, [user, userRole]);

  const { orders, markReady, completeOrder } = useVendorOrders(
    user?.id || "",
    canteen?.id || ""
  );

  if (authLoading || !canteen)
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  const pending = orders.filter((o) => o.status === "pending");
  const ready = orders.filter((o) => o.status === "ready");
  const completed = orders.filter((o) => o.status === "completed");

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-secondary/5">

      <header className="bg-card border-b sticky top-0 z-10 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between">
          <div>
            <div className="flex items-center gap-2">
              <UtensilsCrossed className="h-6 w-6 text-accent" />
              <h1 className="text-2xl font-bold">{canteen.name}</h1>
            </div>
            <p className="text-sm text-muted-foreground">{canteen.location}</p>
          </div>

          <div className="flex gap-2">
            <Button onClick={() => navigate("/vendor/menu")}>
              <Plus className="h-4 w-4 mr-2" /> Manage Menu
            </Button>
            <Button variant="outline" onClick={signOut}>
              <LogOut className="h-4 w-4 mr-2" /> Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">

        {/* COMPLETE ORDER INPUT */}
        <Card className="mb-6 p-4">
          <CardTitle>Complete an Order</CardTitle>
          <CardDescription>Enter the Pickup Code student shows</CardDescription>

          <div className="flex gap-3 mt-4">
            <Input
              placeholder="Enter Pickup Code"
              value={pickupInput}
              onChange={(e) => setPickupInput(e.target.value)}
            />
            <Button
              onClick={() => {
                completeOrder(pickupInput);
                setPickupInput("");
              }}
            >
              Complete Order
            </Button>
          </div>
        </Card>

        {/* TABS */}
        <Tabs defaultValue="pending" className="space-y-6">

          <TabsList>
            <TabsTrigger value="pending">
              <Clock className="h-4 w-4 mr-2" /> Pending ({pending.length})
            </TabsTrigger>

            <TabsTrigger value="ready">
              <CheckCircle2 className="h-4 w-4 mr-2" /> Ready ({ready.length})
            </TabsTrigger>

            <TabsTrigger value="completed">
              <Package className="h-4 w-4 mr-2" /> Completed ({completed.length})
            </TabsTrigger>
          </TabsList>

          {/* Pending Orders */}
          <TabsContent value="pending">
            {pending.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center">No pending orders</CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {pending.map((o) => (
                  <Card key={o.id}>
                    <CardHeader>
                      <CardTitle>{o.student?.name || "Student"}</CardTitle>
                      <CardDescription>₹{o.total_amount}</CardDescription>
                    </CardHeader>

                    <CardContent>
                      {o.order_items.map((i, idx) => (
                        <p key={idx}>{i.quantity}× {i.menu_items.name}</p>
                      ))}

                      <Button className="w-full mt-3" onClick={() => markReady(o.id)}>
                        Mark Ready
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Ready Orders */}
          <TabsContent value="ready">
            {ready.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  Ready orders must be completed using the Pickup Code above.
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mt-4">
                {ready.map((o) => (
                  <Card key={o.id}>
                    <CardHeader>
                      <CardTitle>{o.student?.name || "Student"}</CardTitle>
                      <Badge className="bg-green-600 text-white">Ready</Badge>
                    </CardHeader>

                    <CardContent>
                      {o.order_items.map((i, idx) => (
                        <p key={idx}>{i.quantity}× {i.menu_items.name}</p>
                      ))}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Completed Orders */}
          <TabsContent value="completed">
            {completed.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center">No completed orders</CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {completed.map((o) => (
                  <Card key={o.id}>
                    <CardHeader>
                      <CardTitle>{o.student?.name || "Student"}</CardTitle>
                      <Badge className="bg-green-600 text-white">Completed</Badge>
                    </CardHeader>

                    <CardContent>
                      {o.order_items.map((i, idx) => (
                        <p key={idx}>{i.quantity}× {i.menu_items.name}</p>
                      ))}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

        </Tabs>
      </main>
    </div>
  );
};

export default VendorDashboard;
