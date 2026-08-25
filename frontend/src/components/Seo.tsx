import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const pages: Record<string, { title: string; description: string }> = {
  "/": { title: "HopeBridge | Transparent Demo NGO Donation Platform", description: "Explore transparent demonstration campaigns and a safe, simulated NGO donation experience." },
  "/campaigns": { title: "Campaigns | HopeBridge", description: "Explore demonstration campaigns supporting education, healthcare, food, water, women and disaster recovery." },
  "/impact-stories": { title: "Impact Stories | HopeBridge", description: "Read fictional demonstration stories showing how transparent programme milestones communicate impact." },
  "/about": { title: "About Us | HopeBridge", description: "Learn about the fictional HopeBridge mission, approach and accountability principles." },
  "/contact": { title: "Contact | HopeBridge", description: "Send a demonstration message to the HopeBridge administration dashboard." },
  "/donate": { title: "Demo Donation Checkout | HopeBridge", description: "Complete a safe demonstration donation. No real money or payment credentials are used." },
  "/privacy": { title: "Privacy Policy | HopeBridge", description: "Read the HopeBridge demonstration privacy policy." },
  "/terms": { title: "Terms and Conditions | HopeBridge", description: "Read the terms for this fictional portfolio demonstration." },
  "/admin/login": { title: "Demo Admin Login | HopeBridge", description: "Sign in to the read-only HopeBridge demonstration administration area." },
};

export function Seo() {
  const { pathname } = useLocation();
  useEffect(() => {
    const siteUrl = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, "");
    const fallback = pathname.startsWith("/campaigns/")
      ? { title: "Campaign Details | HopeBridge", description: "Review a transparent HopeBridge demonstration campaign and its planned impact." }
      : pathname.startsWith("/receipt/")
        ? { title: "Demo Donation Receipt | HopeBridge", description: "Printable HopeBridge demonstration donation receipt." }
        : pathname.startsWith("/payment")
          ? { title: "Demo Payment Status | HopeBridge", description: "Review the result of a simulated HopeBridge payment." }
          : pathname.startsWith("/admin")
            ? { title: "Demo Administration | HopeBridge", description: "Read-only HopeBridge demonstration administration dashboard." }
            : { title: "Page Not Found | HopeBridge", description: "The requested HopeBridge page could not be found." };
    const meta = pages[pathname] ?? fallback;
    document.title = meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", meta.description);
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", `${siteUrl}${pathname === "/" ? "" : pathname}`);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", meta.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", meta.description);
    document.querySelector('meta[property="og:url"]')?.setAttribute("content", `${siteUrl}${pathname === "/" ? "" : pathname}`);
  }, [pathname]);
  return null;
}
