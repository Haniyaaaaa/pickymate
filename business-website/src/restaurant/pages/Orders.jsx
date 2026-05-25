import { useEffect, useRef, useState } from "react";
import { supabase } from "../../supabase";
import { useRestaurant } from "../RestaurantContext";
import { useToast } from "../Toast";
import { notifyWebhook } from "../../lib/webhook";
import { CardSkeleton } from "../Skeletons";

const TABS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "preparing", label: "Preparing" },
  { key: "ready", label: "Ready" },
  { key: "completed", label: "Completed" },
];

const COMPLETED = new Set(["delivered", "picked_up", "rejected", "cancelled"]);

function playBeep() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.value = 0.15;
    osc.start();
    setTimeout(() => {
      osc.stop();
      ctx.close();
    }, 200);
  } catch {
    /* audio unavailable */
  }
}

function elapsedSince(dateStr) {
  const mins = Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m ago`;
}

export default function Orders() {
  const { restaurant } = useRestaurant();
  const { toast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");
  const knownIds = useRef(new Set());

  useEffect(() => {
    if (!restaurant?.id) return;
    loadOrders();

    const channel = supabase
      .channel(`orders-${restaurant.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders", filter: `restaurant_id=eq.${restaurant.id}` },
        (payload) => {
          if (payload.eventType === "INSERT") {
            if (!knownIds.current.has(payload.new.id)) {
              playBeep();
              toast("New order received!", "info");
            }
          }
          loadOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [restaurant?.id]);

  async function loadOrders() {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("restaurant_id", restaurant.id)
      .order("created_at", { ascending: false });

    if (!error && data) {
      data.forEach((o) => knownIds.current.add(o.id));
      setOrders(data);
    }
    setLoading(false);
  }

  async function updateStatus(order, newStatus) {
    const { data, error } = await supabase
      .from("orders")
      .update({ status: newStatus })
      .eq("id", order.id)
      .select()
      .single();

    if (error) {
      toast(error.message, "error");
      return;
    }
    await notifyWebhook(data);
    toast(`Order ${newStatus}`);
    loadOrders();
  }

  function filtered() {
    if (tab === "all") return orders;
    if (tab === "completed") return orders.filter((o) => COMPLETED.has(o.status));
    return orders.filter((o) => o.status === tab);
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
      <p className="text-sm text-gray-500">Live order feed — updates automatically</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              tab === t.key ? "bg-[#D0021B] text-white" : "bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)
        ) : filtered().length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center text-gray-500 ring-1 ring-gray-100">
            <p className="text-4xl">📭</p>
            <p className="mt-3 font-medium">No orders yet</p>
            <p className="text-sm">New orders will appear here in real time</p>
          </div>
        ) : (
          filtered().map((order) => (
            <OrderCard key={order.id} order={order} onAction={updateStatus} />
          ))
        )}
      </div>
    </div>
  );
}

function OrderCard({ order, onAction }) {
  const items = Array.isArray(order.items) ? order.items : [];
  const waLink = order.customer_whatsapp
    ? `https://wa.me/${order.customer_whatsapp.replace(/\D/g, "")}`
    : null;

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-gray-900">{order.customer_name || "Customer"}</h3>
          {waLink ? (
            <a href={waLink} target="_blank" rel="noopener noreferrer" className="text-sm text-[#D0021B] hover:underline">
              {order.customer_whatsapp}
            </a>
          ) : (
            <p className="text-sm text-gray-500">{order.customer_whatsapp || "—"}</p>
          )}
        </div>
        <div className="text-end">
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold uppercase text-gray-700">
            {order.status}
          </span>
          <p className="mt-1 text-xs text-gray-400">{elapsedSince(order.created_at)}</p>
        </div>
      </div>

      <ul className="mt-4 space-y-1 text-sm text-gray-700">
        {items.map((item, i) => (
          <li key={i}>
            {typeof item === "string" ? item : `${item.name || item.dish_name}${item.customisations ? ` — ${item.customisations}` : ""}`}
          </li>
        ))}
      </ul>

      {order.special_instructions && (
        <div className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900 ring-1 ring-amber-200">
          {order.special_instructions}
        </div>
      )}

      {order.delivery_address && (
        <p className="mt-2 text-sm text-gray-600">📍 {order.delivery_address}</p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {order.payment_method && (
          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-800">
            {order.payment_method}
          </span>
        )}
        <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
          {order.payment_status || "pending"}
        </span>
        <span className="ms-auto font-bold text-gray-900">PKR {Number(order.total_amount).toLocaleString()}</span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {order.status === "pending" && (
          <>
            <ActionBtn label="Accept" onClick={() => onAction(order, "accepted")} primary />
            <ActionBtn label="Reject" onClick={() => onAction(order, "rejected")} />
          </>
        )}
        {order.status === "accepted" && (
          <ActionBtn label="Mark Preparing" onClick={() => onAction(order, "preparing")} primary />
        )}
        {order.status === "preparing" && (
          <ActionBtn label="Mark Ready" onClick={() => onAction(order, "ready")} primary />
        )}
      </div>
    </div>
  );
}

function ActionBtn({ label, onClick, primary }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
        primary ? "bg-[#D0021B] text-white hover:bg-[#b00218]" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
      }`}
    >
      {label}
    </button>
  );
}
