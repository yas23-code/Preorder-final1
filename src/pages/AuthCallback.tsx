import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

export default function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleOAuthLogin = async () => {
      try {
        // Supabase automatically exchanges the OAuth code
        const { data, error } = await supabase.auth.getSession();

        if (error) {
          console.error("Session error:", error.message);
          navigate("/auth", { replace: true });
          return;
        }

        if (!data.session?.user) {
          navigate("/auth", { replace: true });
          return;
        }

        // ✅ Let useAuth() handle role + redirect
        navigate("/", { replace: true });

      } catch (err) {
        console.error("Auth callback error:", err);
        navigate("/auth", { replace: true });
      }
    };

    handleOAuthLogin();
  }, [navigate]);

  return (
    <div className="flex justify-center items-center min-h-screen">
      <h2 className="text-muted-foreground">Signing you in...</h2>
    </div>
  );
}
