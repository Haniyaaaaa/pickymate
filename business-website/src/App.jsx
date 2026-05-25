import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import { ToastProvider } from "./restaurant/Toast";
import { RestaurantProvider } from "./restaurant/RestaurantContext";
import ProtectedRoute from "./restaurant/ProtectedRoute";
import RestaurantLayout from "./restaurant/RestaurantLayout";
import Login from "./restaurant/pages/Login";
import Apply from "./restaurant/pages/Apply";
import Dashboard from "./restaurant/pages/Dashboard";
import Orders from "./restaurant/pages/Orders";
import MenuPage from "./restaurant/pages/Menu";
import Payments from "./restaurant/pages/Payments";

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <RestaurantProvider>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/restaurant/login" element={<Login />} />
            <Route path="/restaurant/apply" element={<Apply />} />
            <Route
              path="/restaurant/dashboard"
              element={
                <ProtectedRoute>
                  <RestaurantLayout>
                    <Dashboard />
                  </RestaurantLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/restaurant/orders"
              element={
                <ProtectedRoute>
                  <RestaurantLayout>
                    <Orders />
                  </RestaurantLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/restaurant/menu"
              element={
                <ProtectedRoute>
                  <RestaurantLayout>
                    <MenuPage />
                  </RestaurantLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/restaurant/payments"
              element={
                <ProtectedRoute>
                  <RestaurantLayout>
                    <Payments />
                  </RestaurantLayout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </RestaurantProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
