export const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:4000/api";

const demoImageMigrations: Record<string, string> = {
  "campaign-disaster.jpg": "campaign-disaster-relief.webp",
  "campaign-disaster.svg": "campaign-disaster-relief.webp",
  "campaign-education.jpg": "campaign-education.webp",
  "campaign-education.svg": "campaign-education.webp",
  "campaign-food.jpg": "campaign-food-relief.webp",
  "campaign-food.svg": "campaign-food-relief.webp",
  "campaign-healthcare.jpg": "campaign-healthcare.webp",
  "campaign-healthcare.svg": "campaign-healthcare.webp",
  "campaign-water.jpg": "campaign-clean-water.webp",
  "campaign-water.svg": "campaign-clean-water.webp",
  "campaign-women.jpg": "campaign-women-empowerment.webp",
  "campaign-women.svg": "campaign-women-empowerment.webp",
  "story-health.jpg": "impact-mobile-health.webp",
  "story-health.svg": "impact-mobile-health.webp",
  "story-library.jpg": "impact-community-library.webp",
  "story-library.svg": "impact-community-library.webp",
  "story-water.jpg": "campaign-clean-water.webp",
  "story-water.svg": "campaign-clean-water.webp",
};

export function localDemoImage(path: string) {
  const filename = path.split("/").pop()?.toLowerCase();
  return filename && demoImageMigrations[filename]
    ? `/images/${demoImageMigrations[filename]}`
    : path;
}
export async function api<T>(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem("hopebridge_admin_token");
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await response
    .json()
    .catch(() => ({ message: "Unexpected server response" }));
  if (response.status === 401 && path.startsWith("/admin/") && path !== "/admin/login") {
    localStorage.removeItem("hopebridge_admin_token");
    window.location.assign("/admin/login");
  }
  if (!response.ok)
    throw Object.assign(new Error(data.message || "Request failed"), {
      data,
      status: response.status,
    });
  return data as T;
}
export type Campaign = {
  _id: string;
  title: string;
  slug: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  coverImage: string;
  targetAmount: number;
  amountRaised: number;
  donorCount: number;
  status: "draft" | "published" | "archived";
  startDate: string;
  endDate: string;
  urgencyLabel?: string;
  impactBreakdown: {
    label: string;
    percentage?: number;
    description?: string;
  }[];
  gallery: string[];
};
export type Donation = {
  _id: string;
  transactionId?: string;
  receiptNumber?: string;
  campaign: Campaign | string;
  frequency: "one-time" | "monthly";
  amount: number;
  donorName: string;
  email: string;
  phone: string;
  message?: string;
  anonymous: boolean;
  paymentState: "processing" | "successful" | "failed" | "cancelled";
  paymentMode: "demo";
  createdAt: string;
};
export const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
