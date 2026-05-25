import { NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../supabase";
import { useRestaurant } from "./RestaurantContext";
import Logo from "../components/Logo";

const NAV = [
  { to: "/restaurant/dashboard", label: "Dashboard", icon: "📊" },
  { to: "/restaurant/orders", label: "Orders", icon: "📋" },
  { to: "/restaurant/menu", label: "Menu", icon: "🍽️" },
  { to: "/restaurant/payments", label: "Payments", icon: "💳" },
];

export default function RestaurantLayout({ children }) {
  const { restaurant } = useRestaurant();
  const navigate = useNavigate();

  async function logout() {
    await supabase.auth.signOut();
    navigate("/restaurant/login");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo className="h-9 w-9" />
            <div>
              <p className="text-sm font-bold text-[#D0021B]">PickyPal</p>
              <p className="text-xs text-gray-500">{restaurant?.name || "Restaurant"}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6">
        <aside className="hidden w-52 shrink-0 md:block">
          <nav className="sticky top-20 space-y-1">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#D0021B] text-white shadow-md"
                      : "text-gray-700 hover:bg-white hover:shadow-sm"
                  }`
                }
              >
                <span>{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 pb-20 md:pb-6">{children}</main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-gray-200 bg-white md:hidden">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-medium ${
                isActive ? "text-[#D0021B]" : "text-gray-500"
              }`
            }
          >
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
