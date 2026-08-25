import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Link, MemoryRouter, Route, Routes } from "react-router-dom";
import { Progress, CampaignCard } from "../components/UI";
import { localDemoImage } from "../lib/api";
import { ScrollManager } from "../components/ScrollManager";
const campaign = {
  _id: "1",
  title: "Learning Together",
  slug: "learning",
  category: "Education",
  shortDescription: "Equip a classroom with useful learning materials.",
  fullDescription: "Details",
  coverImage: "https://example.test/image.jpg",
  targetAmount: 10000,
  amountRaised: 2500,
  donorCount: 12,
  status: "published" as const,
  startDate: new Date().toISOString(),
  endDate: new Date(Date.now() + 86400000).toISOString(),
  impactBreakdown: [],
  gallery: [],
};
describe("important donation UI", () => {
  it("exposes progress accessibly", () => {
    render(<Progress value={2500} max={10000} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "25",
    );
  });
  it("renders campaign CTA", () => {
    render(
      <MemoryRouter>
        <CampaignCard campaign={campaign} />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("link", { name: /view campaign/i }),
    ).toHaveAttribute("href", "/campaigns/learning");
  });
  it("migrates legacy seeded image paths to local WebP assets", () => {
    expect(localDemoImage("/images/campaign-water.jpg")).toBe(
      "/images/campaign-clean-water.webp",
    );
    expect(localDemoImage("/images/campaign-water.svg")).toBe(
      "/images/campaign-clean-water.webp",
    );
  });
});

describe("route scroll management", () => {
  it("scrolls new routes to the top and preserves hash navigation", async () => {
    const user = userEvent.setup();
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;

    render(
      <MemoryRouter initialEntries={["/first"]}>
        <ScrollManager />
        <Routes>
          <Route path="/first" element={<Link to="/second">Next page</Link>} />
          <Route path="/second" element={<><Link to="#details">Details</Link><div id="details">Target</div></>} />
        </Routes>
      </MemoryRouter>,
    );

    scrollTo.mockClear();
    await user.click(screen.getByRole("link", { name: "Next page" }));
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 0, top: 0, behavior: "auto" });

    await user.click(screen.getByRole("link", { name: "Details" }));
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "auto", block: "start" });
    scrollTo.mockRestore();
  });
});
