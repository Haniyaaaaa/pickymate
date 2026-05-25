import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../supabase";
import { useRestaurant } from "../RestaurantContext";
import { Skeleton } from "../Skeletons";

const METHODS = ["all", "cod", "jazzcash", "easypaisa", "card"];

export default function Payments() {
  const { restaurant } = useRestaurant();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [method, setMethod] = useState("all");

  useEffect(() => {
    if (restaurant?.id) loadOrders();
  }, [restaurant?.id, dateFrom, dateTo]);

  async function loadOrders() {
    setLoading(true);
    let q = supabase
      .from("orders")
      .select("*")
      .eq("restaurant_id", restaurant.id)
      .order("created_at", { ascending: false });

    if (dateFrom) q = q.gte("created_at", new Date(dateFrom).toISOString());
    if (dateTo) {
      const end = new Date(dateTo);
      end.setHours(23, 59, 59, 999);
      q = q.lte("created_at", end.toISOString());
    }

    const { data } = await q;
    setOrders(data || []);
    setLoading(false);
  }

  const filtered = useMemo(() => {
    if (method === "all") return orders;
    return orders.filter((o) => o.payment_method === method);
  }, [orders, method]);

  const totalRevenue = filtered.reduce((s, o) => s + Number(o.total_amount || 0), 0);

  function exportCsv() {
    const headers = ["Date", "Order ID", "Customer", "Items", "Amount", "Payment Method", "Status"];
    const rows = filtered.map((o) => [
      new Date(o.created_at).toLocaleDateString(),
      o.id,
      o.customer_name || "",
      JSON.stringify(o.items),
      o.total_amount,
      o.payment_method || "",
      o.payment_status || "",
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pickypal-payments-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
          <p className="text-sm text-gray-500">Track revenue and export records</p>
        </div>
        <button type="button" onClick={exportCsv} className="rounded-lg bg-[#D0021B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#b00218]">
          Export CSV
        </button>
      </div>

      <div className="mt-4 rounded-2xl bg-white p-6 ring-1 ring-gray-100">
        <p className="text-sm text-gray-500">Total revenue (filtered)</p>
        <p className="text-3xl font-bold text-gray-900">PKR {totalRevenue.toLocaleString()}</p>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="rounded-lg border px-3 py-1.5 text-sm" />
        <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="rounded-lg border px-3 py-1.5 text-sm" />
        <select value={method} onChange={(e) => setMethod(e.target.value)} className="rounded-lg border px-3 py-1.5 text-sm">
          {METHODS.map((m) => (
            <option key={m} value={m}>{m === "all" ? "All methods" : m}</option>
          ))}
        </select>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl bg-white ring-1 ring-gray-100">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Order ID</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b">
                  <td colSpan={7} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td>
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-gray-500">No payment records for this period</td>
              </tr>
            ) : (
              filtered.map((o) => (
                <tr key={o.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3">{new Date(o.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3 font-mono text-xs">{o.id.slice(0, 8)}…</td>
                  <td className="px-4 py-3">{o.customer_name || "—"}</td>
                  <td className="max-w-[200px] truncate px-4 py-3">{JSON.stringify(o.items)}</td>
                  <td className="px-4 py-3 font-medium">PKR {Number(o.total_amount).toLocaleString()}</td>
                  <td className="px-4 py-3">{o.payment_method || "—"}</td>
                  <td className="px-4 py-3">{o.payment_status || "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
