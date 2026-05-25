import { useEffect, useState } from "react";
import { supabase } from "../../supabase";
import { useRestaurant } from "../RestaurantContext";
import { useToast } from "../Toast";
import { notifyWebhook } from "../../lib/webhook";
import { CardSkeleton } from "../Skeletons";

const CATEGORIES = ["Starters", "Main", "Desserts", "Drinks", "Sides"];

export default function MenuPage() {
  const { restaurant } = useRestaurant();
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    if (restaurant?.id) loadMenu();
  }, [restaurant?.id]);

  async function loadMenu() {
    setLoading(true);
    const { data, error } = await supabase
      .from("menu_items")
      .select("*, ingredients(*)")
      .eq("restaurant_id", restaurant.id)
      .order("category");

    if (!error) setItems(data || []);
    setLoading(false);
  }

  async function toggleAvailable(item) {
    const { error } = await supabase
      .from("menu_items")
      .update({ is_available: !item.is_available })
      .eq("id", item.id);
    if (error) toast(error.message, "error");
    else loadMenu();
  }

  async function bulkToggle(available) {
    const { error } = await supabase
      .from("menu_items")
      .update({ is_available: available })
      .eq("restaurant_id", restaurant.id);
    if (error) toast(error.message, "error");
    else {
      toast(available ? "All items marked available" : "All items marked unavailable");
      loadMenu();
    }
  }

  async function deleteItem(id) {
    const { error } = await supabase.from("menu_items").delete().eq("id", id);
    if (error) toast(error.message, "error");
    else {
      toast("Item deleted");
      setDeleteId(null);
      loadMenu();
    }
  }

  const grouped = items.reduce((acc, item) => {
    const cat = item.category || "Main";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Menu</h1>
          <p className="text-sm text-gray-500">{items.length} items</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => bulkToggle(true)} className="rounded-lg bg-gray-100 px-3 py-1.5 text-sm font-medium hover:bg-gray-200">
            All available
          </button>
          <button type="button" onClick={() => bulkToggle(false)} className="rounded-lg bg-gray-100 px-3 py-1.5 text-sm font-medium hover:bg-gray-200">
            All unavailable
          </button>
          <button
            type="button"
            onClick={() => { setEditing(null); setDrawerOpen(true); }}
            className="rounded-lg bg-[#D0021B] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[#b00218]"
          >
            + Add dish
          </button>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-2xl bg-white p-12 text-center ring-1 ring-gray-100">
          <p className="text-4xl">🍽️</p>
          <p className="mt-3 font-medium text-gray-700">No menu items yet</p>
          <p className="text-sm text-gray-500">Add your first dish to get started</p>
        </div>
      ) : (
        Object.entries(grouped).map(([category, catItems]) => (
          <div key={category} className="mt-8">
            <h2 className="mb-3 text-lg font-bold text-gray-800">{category}</h2>
            <div className="space-y-3">
              {catItems.map((item) => (
                <div key={item.id} className="flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-gray-100">
                  {item.photo_url ? (
                    <img src={item.photo_url} alt="" className="h-16 w-16 rounded-xl object-cover" />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-gray-100 text-2xl">🍴</div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-900">{item.dish_name || item.name}</p>
                    <p className="text-sm text-gray-500">PKR {Number(item.price).toLocaleString()}</p>
                  </div>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={item.is_available} onChange={() => toggleAvailable(item)} className="accent-[#D0021B]" />
                    Available
                  </label>
                  <button type="button" onClick={() => { setEditing(item); setDrawerOpen(true); }} className="text-sm font-medium text-[#D0021B] hover:underline">
                    Edit
                  </button>
                  <button type="button" onClick={() => setDeleteId(item.id)} className="text-sm text-red-600 hover:underline">
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      {drawerOpen && (
        <DishDrawer
          item={editing}
          restaurantId={restaurant.id}
          onClose={() => setDrawerOpen(false)}
          onSaved={() => { setDrawerOpen(false); loadMenu(); }}
        />
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="font-bold text-gray-900">Delete this dish?</h3>
            <p className="mt-2 text-sm text-gray-600">This action cannot be undone.</p>
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => setDeleteId(null)} className="flex-1 rounded-lg bg-gray-100 py-2 text-sm font-medium">
                Cancel
              </button>
              <button type="button" onClick={() => deleteItem(deleteId)} className="flex-1 rounded-lg bg-red-600 py-2 text-sm font-medium text-white">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DishDrawer({ item, restaurantId, onClose, onSaved }) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: item?.dish_name || item?.name || "",
    category: item?.category || "Main",
    price: item?.price || "",
    photo: null,
    photoUrl: item?.photo_url || "",
    ingredients: item?.ingredients?.map((i) => ({ name: i.name, is_removable: i.is_removable })) || [],
  });
  const [newIng, setNewIng] = useState({ name: "", is_removable: true });

  function addIngredient() {
    if (!newIng.name.trim()) return;
    setForm((f) => ({ ...f, ingredients: [...f.ingredients, { ...newIng, name: newIng.name.trim() }] }));
    setNewIng({ name: "", is_removable: true });
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);

    let photoUrl = form.photoUrl;
    if (form.photo) {
      const ext = form.photo.name.split(".").pop();
      const path = `${restaurantId}/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("menu-photos").upload(path, form.photo);
      if (upErr) {
        setSaving(false);
        toast(upErr.message, "error");
        return;
      }
      const { data: urlData } = supabase.storage.from("menu-photos").getPublicUrl(path);
      photoUrl = urlData.publicUrl;
    }

    const payload = {
      restaurant_id: restaurantId,
      dish_name: form.name,
      category: form.category,
      price: Number(form.price),
      photo_url: photoUrl || null,
      is_available: true,
    };

    let itemId = item?.id;
    if (item) {
      const { error } = await supabase.from("menu_items").update(payload).eq("id", item.id);
      if (error) { setSaving(false); toast(error.message, "error"); return; }
      await supabase.from("ingredients").delete().eq("menu_item_id", item.id);
    } else {
      const { data, error } = await supabase.from("menu_items").insert(payload).select().single();
      if (error) { setSaving(false); toast(error.message, "error"); return; }
      itemId = data.id;
    }

    if (form.ingredients.length) {
      await supabase.from("ingredients").insert(
        form.ingredients.map((ing) => ({
          menu_item_id: itemId,
          name: ing.name,
          is_removable: ing.is_removable,
        }))
      );
    }

    await notifyWebhook({ event: "menu_updated", restaurant_id: restaurantId, item: { ...payload, id: itemId } });
    setSaving(false);
    toast("Dish saved");
    onSaved();
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">{item ? "Edit dish" : "Add dish"}</h2>
          <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-800">✕</button>
        </div>

        <form onSubmit={handleSave} className="mt-6 space-y-4">
          <Field label="Name" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} required />
          <div>
            <label className="mb-1 block text-sm font-medium">Category</label>
            <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm">
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <Field label="Price (PKR)" type="number" value={form.price} onChange={(v) => setForm((f) => ({ ...f, price: v }))} required />
          <div>
            <label className="mb-1 block text-sm font-medium">Photo</label>
            <input type="file" accept="image/*" onChange={(e) => setForm((f) => ({ ...f, photo: e.target.files?.[0] || null }))} className="text-sm" />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Ingredients</label>
            <div className="flex flex-wrap gap-2">
              {form.ingredients.map((ing, i) => (
                <span key={i} className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-sm">
                  {ing.name}{ing.is_removable ? " (removable)" : ""}
                  <button type="button" onClick={() => setForm((f) => ({ ...f, ingredients: f.ingredients.filter((_, j) => j !== i) }))} className="text-gray-500 hover:text-red-600">×</button>
                </span>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              <input value={newIng.name} onChange={(e) => setNewIng((n) => ({ ...n, name: e.target.value }))} placeholder="Ingredient" className="flex-1 rounded-lg border px-3 py-1.5 text-sm" />
              <label className="flex items-center gap-1 text-xs">
                <input type="checkbox" checked={newIng.is_removable} onChange={(e) => setNewIng((n) => ({ ...n, is_removable: e.target.checked }))} />
                Removable
              </label>
              <button type="button" onClick={addIngredient} className="rounded-lg bg-gray-100 px-3 text-sm">Add</button>
            </div>
          </div>

          <button type="submit" disabled={saving} className="w-full rounded-xl bg-[#D0021B] py-3 text-sm font-semibold text-white disabled:opacity-60">
            {saving ? "Saving…" : "Save dish"}
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", required }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <input type={type} required={required} value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm" />
    </div>
  );
}
