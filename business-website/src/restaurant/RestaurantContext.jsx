import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../supabase";

const RestaurantContext = createContext(null);

export function RestaurantProvider({ children }) {
  const [session, setSession] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      if (s) fetchRestaurant(s.user.id);
      else setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      if (s) fetchRestaurant(s.user.id);
      else {
        setRestaurant(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchRestaurant(userId) {
    setLoading(true);
    const { data, error } = await supabase
      .from("restaurants")
      .select("*")
      .eq("owner_user_id", userId)
      .maybeSingle();

    if (!error) setRestaurant(data);
    setLoading(false);
  }

  async function refreshRestaurant() {
    if (session?.user?.id) await fetchRestaurant(session.user.id);
  }

  return (
    <RestaurantContext.Provider
      value={{ session, restaurant, loading, refreshRestaurant, setRestaurant }}
    >
      {children}
    </RestaurantContext.Provider>
  );
}

export function useRestaurant() {
  const ctx = useContext(RestaurantContext);
  if (!ctx) throw new Error("useRestaurant must be used within RestaurantProvider");
  return ctx;
}
