import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../supabase";
import { useRestaurant } from "../RestaurantContext";
import { useToast } from "../Toast";
import { StatCardSkeleton } from "../Skeletons";

export default function Dashboard() {
  const { restaurant, refreshRestaurant } = useRestaurant();
  const { toast } = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    if (restaurant?.id) loadStats();
  }, [restaurant?.id]);

  async function loadStats() {
    setLoading(true);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [ordersRes, menuRes] = await Promise.all([
      supabase
        .from("orders")
        .select("id, total_amount, status, created_at")
        .eq("restaurant_id", restaurant.id)
        .gte("created_at", today.toISOString()),
      supabase
        .from("menu_items")
        .select("id", { count: "exact", head: true })
        .eq("restaurant_id", restaurant.id)
        .eq("is_available", true),
    ]);

    const orders = ordersRes.data || [];
    const todayOrders = orders.length;
    const todayRevenue = orders.reduce((s, o) => s + Number(o.total_amount || 0), 0);
    const pendingOrders = orders.filter((o) => o.status === "pending").length;

    setStats({
      todayOrders,
      todayRevenue,
      activeMenu: menuRes.count ?? 0,
      pendingOrders,
    });
    setLoading(false);
  }

  async function toggleOpen() {
    setToggling(true);
    const { error } = await supabase
      .from("restaurants")
      .update({ is_open: !restaurant.is_open })
      .eq("id", restaurant.id);
    setToggling(false);
    if (error) {
      toast(error.message, "error");
      return;
    }
    await refreshRestaurant();
    toast(restaurant.is_open ? "Restaurant marked closed" : "Restaurant is now open");
  }

  const cards = stats
    ? [
        { label: "Today's Orders", value: stats.todayOrders, icon: "📋" },
        { label: "Today's Revenue", value: `PKR ${stats.todayRevenue.toLocaleString()}`, icon: "💰" },
        { label: "Active Menu Items", value: stats.activeMenu, icon: "🍽️" },
        { label: "Pending Orders", value: stats.pendingOrders, icon: "⏳" },
      ]
    : [];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500">Overview for {restaurant?.name}</p>
        </div>
        <button
          type="button"
          disabled={toggling}
          onClick={toggleOpen}
          className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
            restaurant?.is_open
              ? "bg-green-100 text-green-800 hover:bg-green-200"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          {toggling ? "Updating…" : restaurant?.is_open ? "🟢 Open" : "🔴 Closed"}
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
          : cards.map((c) => (
              <div key={c.label} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500">{c.label}</p>
                  <span className="text-xl">{c.icon}</span>
                </div>
                <p className="mt-2 text-2xl font-bold text-gray-900">{c.value}</p>
              </div>
            ))}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { to: "/restaurant/orders", label: "View Orders", desc: "Manage live orders", icon: "📋" },
          { to: "/restaurant/menu", label: "Manage Menu", desc: "Add & edit dishes", icon: "🍽️" },
          { to: "/restaurant/payments", label: "Payments", desc: "Track revenue", icon: "💳" },
        ].map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100 transition hover:shadow-md hover:ring-[#D0021B]/30"
          >
            <span className="text-2xl">{link.icon}</span>
            <h3 className="mt-3 font-bold text-gray-900">{link.label}</h3>
            <p className="mt-1 text-sm text-gray-500">{link.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
