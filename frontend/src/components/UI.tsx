import { Link } from "react-router-dom";
import type { Campaign } from "../lib/api";
import { localDemoImage, money } from "../lib/api";
export function SectionHead({
  eyebrow,
  title,
  copy,
  level = "h2",
}: {
  eyebrow: string;
  title: string;
  copy?: string;
  level?: "h1" | "h2";
}) {
  const Heading = level;
  return (
    <div className="mx-auto max-w-3xl text-center">
      <p className="eyebrow">{eyebrow}</p>
      <Heading className="section-title">{title}</Heading>
      {copy && <p className="mt-5 text-lg leading-8 text-slate-600">{copy}</p>}
    </div>
  );
}
export function Progress({ value, max }: { value: number; max: number }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div>
      <div className="mb-2 flex justify-between text-sm font-bold">
        <span>{money(value)} raised</span>
        <span>{pct}%</span>
      </div>
      <div
        className="h-2.5 overflow-hidden rounded-full bg-forest-100"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${pct}% funded`}
      >
        <div
          className="h-full rounded-full bg-gold-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-2 text-sm text-slate-500">Goal {money(max)}</p>
    </div>
  );
}
export function CampaignCard({ campaign }: { campaign: Campaign }) {
  const days = Math.max(
    0,
    Math.ceil((new Date(campaign.endDate).getTime() - Date.now()) / 86400000),
  );
  return (
    <article className="card flex h-full flex-col overflow-hidden p-0">
      <img
        src={localDemoImage(campaign.coverImage)}
        alt={`Community-focused scene representing the ${campaign.title} demo campaign`}
        className="aspect-[3/2] w-full object-cover"
        width="1440"
        height="960"
        loading="lazy"
      />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full bg-forest-100 px-3 py-1 text-xs font-bold text-forest-800">
            {campaign.category}
          </span>
          {campaign.urgencyLabel && (
            <span className="text-xs font-bold text-gold-600">
              {campaign.urgencyLabel}
            </span>
          )}
        </div>
        <h3 className="mt-4 font-serif text-2xl font-bold">{campaign.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
          {campaign.shortDescription}
        </p>
        <div className="mt-5">
          <Progress value={campaign.amountRaised} max={campaign.targetAmount} />
        </div>
        <div className="mt-3 flex justify-between text-xs text-slate-500">
          <span>{campaign.donorCount} demo donors</span>
          <span>{days} days left</span>
        </div>
        <Link className="btn-secondary mt-5" to={`/campaigns/${campaign.slug}`}>
          View campaign
        </Link>
      </div>
    </article>
  );
}
export function Loading() {
  return (
    <div className="container-page py-24 text-center" role="status">
      <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-forest-100 border-t-forest-800" />
      <p className="mt-4">Loading…</p>
    </div>
  );
}
