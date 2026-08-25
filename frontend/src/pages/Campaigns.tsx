import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api, Campaign, localDemoImage, money } from "../lib/api";
import { CampaignCard, Loading, Progress, SectionHead } from "../components/UI";
export function Campaigns() {
  const [items, setItems] = useState<Campaign[] | null>(null);
  const [category, setCategory] = useState("All");
  useEffect(() => {
    api<Campaign[]>("/campaigns")
      .then(setItems)
      .catch(() => setItems([]));
  }, []);
  if (!items) return <Loading />;
  const categories = ["All", ...new Set(items.map((i) => i.category))];
  const shown =
    category === "All" ? items : items.filter((i) => i.category === category);
  return (
    <section className="py-18">
      <div className="container-page">
        <SectionHead
          level="h1"
          eyebrow="Active initiatives"
          title="Every campaign has a measurable destination"
          copy="Explore six fictional programmes shaped around transparent goals and practical community outcomes."
        />
        <div
          className="mt-10 flex flex-wrap justify-center gap-2"
          aria-label="Filter campaigns"
        >
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-4 py-2 font-bold ${category === c ? "bg-forest-800 text-white" : "bg-forest-100 text-forest-800"}`}
            >
              {c}
            </button>
          ))}
        </div>
        {shown.length ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {shown.map((c) => (
              <CampaignCard key={c._id} campaign={c} />
            ))}
          </div>
        ) : (
          <p className="py-20 text-center">No campaigns match this filter.</p>
        )}
      </div>
    </section>
  );
}
export function CampaignDetail() {
  const { slug } = useParams();
  const [item, setItem] = useState<Campaign | null | undefined>();
  useEffect(() => {
    api<Campaign>(`/campaigns/${slug}`)
      .then(setItem)
      .catch(() => setItem(null));
  }, [slug]);
  if (item === undefined) return <Loading />;
  if (!item)
    return (
      <div className="container-page py-24 text-center">
        <h1 className="section-title">Campaign not found</h1>
        <Link className="btn-primary mt-6" to="/campaigns">
          Browse campaigns
        </Link>
      </div>
    );
  const remaining = Math.max(0, item.targetAmount - item.amountRaised);
  return (
    <>
      <section className="bg-cream-100 py-16">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <img
            src={localDemoImage(item.coverImage)}
            alt={`Community-focused scene representing the ${item.title} demo campaign`}
            className="aspect-[4/3] w-full rounded-[2rem] object-cover"
            width="1440"
            height="960"
          />
          <div>
            <p className="eyebrow">
              {item.category} · {item.urgencyLabel}
            </p>
            <h1 className="mt-4 font-serif text-5xl font-bold leading-tight">
              {item.title}
            </h1>
            <p className="mt-5 text-lg leading-8 text-slate-600">
              {item.shortDescription}
            </p>
            <div className="mt-7">
              <Progress value={item.amountRaised} max={item.targetAmount} />
            </div>
            <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
              <div>
                <b>{money(remaining)}</b>
                <br />
                remaining
              </div>
              <div>
                <b>{item.donorCount}</b>
                <br />
                demo donors
              </div>
            </div>
            <Link
              className="btn-primary mt-8"
              to={`/donate?campaign=${item._id}`}
            >
              Support this campaign
            </Link>
          </div>
        </div>
      </section>
      <section className="py-16">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_360px]">
          <article>
            <h2 className="font-serif text-3xl font-bold">
              Why this work matters
            </h2>
            <p className="mt-5 whitespace-pre-line text-lg leading-8 text-slate-600">
              {item.fullDescription}
            </p>
            <h2 className="mt-12 font-serif text-3xl font-bold">
              Planned impact
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {item.impactBreakdown.map((i) => (
                <div className="card" key={i.label}>
                  <p className="text-xl font-bold text-forest-900">{i.label}</p>
                  <p className="mt-2 text-slate-600">{i.description}</p>
                </div>
              ))}
            </div>
          </article>
          <aside className="card h-fit lg:sticky lg:top-24">
            <h2 className="text-xl font-bold">Create measurable change</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Complete a short demo checkout. No real money or payment
              credentials are used.
            </p>
            <Link
              className="btn-primary mt-6 w-full"
              to={`/donate?campaign=${item._id}`}
            >
              Donate to this campaign
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}
