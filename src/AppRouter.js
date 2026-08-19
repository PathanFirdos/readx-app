import { Routes, Route, Navigate } from "react-router-dom";
import ProfilePage from "./ProfilePage";
import OrdersPage from "./OrdersPage";
import WishlistPage from "./WishlistPage";
import AddressPage from "./AddressPage";
import PasswordPage from "./PasswordPage";
import PersonalSettingsPage from "./PersonalSettingsPage"; // Personal settings page

function AppRouter() {
  return (
    <Routes>
      {/* Default profile route */}
      <Route path="/profile" element={<ProfilePage />} />

      {/* Individual sections */}
      <Route path="/profile/orders" element={<OrdersPage />} />
      <Route path="/profile/wishlist" element={<WishlistPage />} />
      <Route path="/profile/address" element={<AddressPage />} />
      <Route path="/profile/password" element={<PasswordPage />} />
      <Route path="/profile/settings" element={<PersonalSettingsPage />} />
    </Routes>
  );
}

export default AppRouter;
