import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./index.css";
import { Layout } from "./components/Layout";
import { Loading } from "./components/UI";
import { Seo } from "./components/Seo";
import { ScrollManager } from "./components/ScrollManager";
import { Home } from "./pages/Home";
import { CampaignDetail, Campaigns } from "./pages/Campaigns";
import {
  About,
  ContactPage,
  ImpactStories,
  Legal,
  NotFound,
} from "./pages/Static";
import { Donate, Payment, PaymentStatus, Receipt } from "./pages/Donate";
const Admin = lazy(() => import("./pages/AdminRoutes"));
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <ScrollManager />
      <Seo />
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="campaigns" element={<Campaigns />} />
            <Route path="campaigns/:slug" element={<CampaignDetail />} />
            <Route path="impact-stories" element={<ImpactStories />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="donate" element={<Donate />} />
            <Route path="payment/:id" element={<Payment />} />
            <Route path="payment-status/:status" element={<PaymentStatus />} />
            <Route path="receipt/:transaction" element={<Receipt />} />
            <Route path="privacy" element={<Legal type="privacy" />} />
            <Route path="terms" element={<Legal type="terms" />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="admin/*" element={<Admin />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  </StrictMode>,
);
