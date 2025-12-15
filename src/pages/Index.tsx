import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  UtensilsCrossed,
  Clock,
  ShoppingBag,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const Index = () => {
  const navigate = useNavigate();
  const { user, userRole, loading } = useAuth();
  const videoRef = useRef<HTMLVideoElement>(null);

  // ✅ ONLY redirect logic — NO OAuth handling here
  useEffect(() => {
    if (loading) return;

    // Not logged in → go to auth
    if (!user) {
      navigate("/auth", { replace: true });
      return;
    }

    // Logged in but role still loading → wait
    if (!userRole) return;

    // Redirect by role
    if (userRole === "student") {
      navigate("/student", { replace: true });
    } else if (userRole === "vendor") {
      navigate("/vendor", { replace: true });
    }
  }, [user, userRole, loading, navigate]);

  useEffect(() => {
    videoRef.current?.play().catch(() => {});
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-dvh">
      <video
        className="fixed inset-0 w-full h-dvh object-cover object-center z-0 pointer-events-none"
        src="/background_video%20.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster="/hero-poster.jpg"
      />

      <div className="relative z-10 min-h-dvh bg-gradient-to-br from-primary/5 via-transparent to-secondary/5">
        {/* Hero Section */}
        <section className="container mx-auto px-4 py-16 text-center">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-accent/10 rounded-full">
              <UtensilsCrossed className="h-16 w-16 text-accent" />
            </div>
          </div>

          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            CanteenGo
          </h1>

          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Skip the queue. Order ahead. Enjoy your meal.
          </p>

          <div className="max-w-3xl mx-auto mb-8">
            <div className="rounded-2xl overflow-hidden shadow-lg bg-black/5">
              <video
                className="w-full h-full"
                autoPlay
                muted
                playsInline
                preload="auto"
                loop
                ref={videoRef}
              >
                <source src="/video1.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>
          </div>

          <div className="flex gap-4 justify-center flex-wrap">
            <Button size="lg" onClick={() => navigate("/auth")}>
              Get Started
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate("/auth")}>
              Sign In
            </Button>
          </div>
        </section>

        {/* Features Section */}
        <section className="container mx-auto px-4 py-16">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="text-center">
              <CardContent className="pt-8">
                <ShoppingBag className="h-10 w-10 mx-auto mb-4 text-accent" />
                <h3 className="text-xl font-bold mb-3">Browse & Order</h3>
                <p className="text-muted-foreground">
                  View menus and place your order in seconds
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="pt-8">
                <Clock className="h-10 w-10 mx-auto mb-4 text-accent" />
                <h3 className="text-xl font-bold mb-3">Skip the Wait</h3>
                <p className="text-muted-foreground">
                  Your food is ready when you arrive
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="pt-8">
                <CheckCircle2 className="h-10 w-10 mx-auto mb-4 text-accent" />
                <h3 className="text-xl font-bold mb-3">Pick Up & Enjoy</h3>
                <p className="text-muted-foreground">
                  Quick pickup, no queues
                </p>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Index;
