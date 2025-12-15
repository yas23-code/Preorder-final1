import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { User, Session } from "@supabase/supabase-js";
import { toast } from "sonner";

export type UserRole = "student" | "vendor" | null;

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [loading, setLoading] = useState(true);

  // 🔹 Fetch role safely
  const fetchRole = async (id: string) => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", id)
      .maybeSingle();

    setUserRole((data?.role as UserRole) ?? null);
  };

  useEffect(() => {
    const fallback = setTimeout(() => setLoading(false), 3000);

    // Initial session load
    supabase.auth.getSession().then(async ({ data }) => {
      const session = data.session;
      setSession(session);
      setUser(session?.user ?? null);

      if (session?.user) {
        await fetchRole(session.user.id);
      } else {
        setUserRole(null);
      }

      setLoading(false);
      clearTimeout(fallback);
    });

    // Auth state listener
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);

      supabase.auth.onAuthStateChange((_event, session) => {
  console.log("AUTH EVENT:", _event);
  console.log("SESSION:", session);
});


      if (session?.user) {
        await fetchRole(session.user.id);
      } else {
        setUserRole(null);
      }
    });

    return () => {
      subscription.unsubscribe();
      clearTimeout(fallback);
    };
  }, []);

  // 🔹 Email Sign Up
  const signUp = async (
    email: string,
    password: string,
    name: string,
    role: "student" | "vendor"
  ) => {
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name } },
      });

      if (error) throw error;

      toast.success("Account created!");
      // role handled by DB trigger
    } catch (err: any) {
      toast.error(err.message || "Signup failed");
    }
  };

  // 🔹 Email Sign In
  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      toast.success("Signed in!");
      return true;
    } catch (err: any) {
      toast.error(err.message || "Login failed");
      return false;
    }
  };

  // 🔹 Logout
  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setUserRole(null);
  };

  return {
    user,
    session,
    userRole,
    loading,
    signUp,
    signIn,
    signOut,
  };
};
