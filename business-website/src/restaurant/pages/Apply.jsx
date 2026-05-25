import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../supabase";
import Logo from "../../components/Logo";
import { useToast } from "../Toast";

const CITIES = ["Lahore", "Karachi", "Islamabad", "Peshawar", "Quetta"];
const API_URL = import.meta.env.VITE_API_URL ?? "";

export default function Apply() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submittedNote, setSubmittedNote] = useState("");
  const [form, setForm] = useState({
    restaurantName: "",
    ownerName: "",
    email: "",
    password: "",
    whatsapp: "",
    address: "",
    city: "Lahore",
    cuisineType: "",
  });

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (form.password.length < 6) {
      toast("Password must be at least 6 characters.", "error");
      return;
    }

    setLoading(true);

    try {
      const resp = await fetch(`${API_URL}/api/restaurant/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email.trim(),
          password: form.password,
          restaurantName: form.restaurantName.trim(),
          ownerName: form.ownerName.trim(),
          whatsapp: form.whatsapp.trim(),
          address: form.address.trim(),
          city: form.city,
          cuisineType: form.cuisineType.trim(),
        }),
      });

      const json = await resp.json().catch(() => ({}));

      if (!resp.ok) {
        throw new Error(json.error || "Registration failed. Is the PickyPal server running?");
      }

      if (supabase) {
        await supabase.auth.signInWithPassword({
          email: form.email.trim(),
          password: form.password,
        });
      }

      setSubmittedNote("We will contact you within 24 hours.");
      setSubmitted(true);
      toast("Application submitted successfully!");
    } catch (err) {
      const msg = err.message || "Something went wrong";
      if (msg.includes("Failed to fetch") || msg.includes("NetworkError")) {
        toast("Cannot reach server. Run: cd server && npm run dev", "error");
      } else {
        toast(msg, "error");
      }
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
          <p className="text-5xl">✅</p>
          <h1 className="mt-4 text-2xl font-bold text-gray-900">Application submitted!</h1>
          <p className="mt-2 text-gray-600">{submittedNote || "We will contact you within 24 hours."}</p>
          <Link
            to="/restaurant/login"
            className="mt-6 inline-block rounded-xl bg-[#D0021B] px-6 py-2.5 text-sm font-semibold text-white"
          >
            Go to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-lg ring-1 ring-gray-100">
        <div className="mb-6 flex flex-col items-center">
          <Logo className="h-12 w-12" />
          <h1 className="mt-3 text-2xl font-bold text-gray-900">Join PickyPal</h1>
          <p className="text-sm text-gray-500">Apply as a restaurant partner</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Restaurant name" value={form.restaurantName} onChange={(v) => update("restaurantName", v)} required />
          <Field label="Owner name" value={form.ownerName} onChange={(v) => update("ownerName", v)} required />
          <Field label="Email" type="email" value={form.email} onChange={(v) => update("email", v)} required />
          <Field
            label="Password (min 6 characters)"
            type="password"
            value={form.password}
            onChange={(v) => update("password", v)}
            required
            minLength={6}
          />
          <Field label="WhatsApp number" value={form.whatsapp} onChange={(v) => update("whatsapp", v)} required placeholder="923001234567" />
          <Field label="Address" value={form.address} onChange={(v) => update("address", v)} required />
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">City</label>
            <select
              value={form.city}
              onChange={(e) => update("city", e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#D0021B]"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <Field label="Cuisine type" value={form.cuisineType} onChange={(v) => update("cuisineType", v)} required placeholder="e.g. Italian, Pakistani" />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#D0021B] py-3 text-sm font-semibold text-white hover:bg-[#b00218] disabled:opacity-60"
          >
            {loading ? "Submitting…" : "Submit application"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-600">
          Already registered?{" "}
          <Link to="/restaurant/login" className="font-semibold text-[#D0021B] hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", required, placeholder, minLength }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">{label}</label>
      <input
        type={type}
        required={required}
        minLength={minLength}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#D0021B] focus:ring-2 focus:ring-[#D0021B]/20"
      />
    </div>
  );
}
