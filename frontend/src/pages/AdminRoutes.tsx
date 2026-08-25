import { Route, Routes } from "react-router-dom";
import {
  AdminCampaigns,
  AdminLayout,
  AdminLogin,
  Dashboard,
  Donations,
  Messages,
  SettingsPage,
} from "./Admin";
import { AdminStories } from "./AdminStories";
export default function AdminRoutes() {
  return (
    <Routes>
      <Route path="login" element={<AdminLogin />} />
      <Route element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="campaigns" element={<AdminCampaigns />} />
        <Route path="stories" element={<AdminStories />} />
        <Route path="donations" element={<Donations />} />
        <Route path="messages" element={<Messages />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  );
}
