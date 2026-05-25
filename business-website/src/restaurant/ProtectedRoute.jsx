import { Navigate, useLocation } from "react-router-dom";
import { useRestaurant } from "./RestaurantContext";

export default function ProtectedRoute({ children }) {
  const { session, restaurant, loading } = useRestaurant();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#D0021B] border-t-transparent" />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/restaurant/login" state={{ from: location }} replace />;
  }

  if (!restaurant?.is_approved) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
          <p className="text-4xl">⏳</p>
          <h2 className="mt-4 text-xl font-bold text-gray-900">Application pending</h2>
          <p className="mt-2 text-gray-600">
            Your restaurant application is being reviewed. We will contact you within 24 hours.
          </p>
        </div>
      </div>
    );
  }

  return children;
}
