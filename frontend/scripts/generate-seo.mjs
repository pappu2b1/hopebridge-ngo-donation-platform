import { writeFile } from "node:fs/promises";

const siteUrl = (process.env.SITE_URL || process.env.VITE_SITE_URL || "https://hopebridge.example").replace(/\/$/, "");
const routes = ["/", "/campaigns", "/impact-stories", "/about", "/contact", "/donate", "/privacy", "/terms"];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map((route) => `  <url><loc>${siteUrl}${route}</loc></url>`).join("\n")}\n</urlset>\n`;
const robots = `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${siteUrl}/sitemap.xml\n`;
await Promise.all([
  writeFile(new URL("../public/sitemap.xml", import.meta.url), sitemap),
  writeFile(new URL("../public/robots.txt", import.meta.url), robots),
]);
console.log(`Generated sitemap.xml and robots.txt for ${siteUrl}`);
