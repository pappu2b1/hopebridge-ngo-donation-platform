import {
  ArrowRight,
  CheckCircle2,
  Droplets,
  GraduationCap,
  HeartPulse,
  ShieldCheck,
  Utensils,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, Campaign } from "../lib/api";
import { CampaignCard, SectionHead } from "../components/UI";
const impacts = [
  {
    amount: "₹500",
    text: "can equip one learner with essential school supplies",
    icon: GraduationCap,
  },
  {
    amount: "₹1,000",
    text: "can provide nutritious meals for a family for a week",
    icon: Utensils,
  },
  {
    amount: "₹2,500",
    text: "can support a preventive health screening camp",
    icon: HeartPulse,
  },
  {
    amount: "₹5,000",
    text: "can help install clean-water access for a household",
    icon: Droplets,
  },
];
export function Home() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  useEffect(() => {
    api<Campaign[]>("/campaigns")
      .then(setCampaigns)
      .catch(() => setCampaigns([]));
  }, []);
  return (
    <>
      <section className="relative overflow-hidden bg-cream-100 py-18 sm:py-24">
        <div className="container-page grid items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
          <div>
            <p className="eyebrow">Transparent giving. Visible outcomes.</p>
            <h1 className="mt-4 max-w-3xl font-serif text-5xl font-bold leading-[1.04] text-forest-950 sm:text-6xl lg:text-7xl">
              Small acts build{" "}
              <span className="text-gold-600">stronger futures.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
              Help demonstration communities access education, healthcare and
              essential resources through campaigns designed around measurable
              milestones.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="btn-primary" to="/donate">
                Make a demo donation <ArrowRight className="ml-2 h-5" />
              </Link>
              <Link className="btn-secondary" to="/impact-stories">
                See the impact
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-5 text-sm font-semibold text-forest-800">
              <span className="flex gap-2">
                <ShieldCheck className="h-5" />
                Demo payment only
              </span>
              <span className="flex gap-2">
                <CheckCircle2 className="h-5" />
                Transparent allocation
              </span>
            </div>
          </div>
          <div className="relative">
            <img
              className="aspect-[4/5] w-full rounded-[2.5rem] object-cover shadow-2xl"
              src="/images/hero-hopebridge.webp"
              alt="A fictional community learning and gardening together in warm morning light"
              width="1440"
              height="960"
            />
            <div className="absolute -bottom-5 -left-3 rounded-2xl bg-white p-5 shadow-xl sm:-left-8">
              <p className="text-3xl font-black text-forest-800">12,480+</p>
              <p className="text-sm text-slate-600">demo lives represented</p>
            </div>
          </div>
        </div>
      </section>
      <section className="py-20">
        <div className="container-page">
          <SectionHead
            eyebrow="Your contribution in action"
            title="Choose the change you want to create"
            copy="Suggested amounts connect generosity with a clear, understandable demonstration outcome."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {impacts.map(({ amount, text, icon: Icon }) => (
              <Link
                to="/donate"
                key={amount}
                className="card group hover:-translate-y-1"
              >
                <Icon className="h-8 w-8 text-gold-600" />
                <p className="mt-5 text-2xl font-black text-forest-900">
                  {amount}
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
                <span className="mt-5 inline-flex items-center font-bold text-forest-800">
                  Choose amount{" "}
                  <ArrowRight className="ml-2 h-4 transition group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-forest-950 py-20 text-white">
        <div className="container-page">
          <SectionHead
            eyebrow="Urgent campaigns"
            title="Support a need that speaks to you"
            copy="Each fictional campaign includes a target, timeline and transparent impact plan."
          />
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {campaigns.slice(0, 3).map((c) => (
              <CampaignCard key={c._id} campaign={c} />
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link className="btn-primary" to="/campaigns">
              Explore all campaigns
            </Link>
          </div>
        </div>
      </section>
      <section className="py-20">
        <div className="container-page grid gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Where your donation goes</p>
            <h2 className="section-title">Clarity at every step</h2>
            <p className="mt-5 text-lg leading-8 text-slate-600">
              Our demonstration allocation model shows how every rupee would be
              planned and reported.
            </p>
            <div className="mt-8 space-y-5">
              {[
                ["72%", "Direct programmes"],
                ["18%", "Local delivery & monitoring"],
                ["10%", "Operations & safeguards"],
              ].map(([pct, label]) => (
                <div key={label}>
                  <div className="mb-2 flex justify-between font-bold">
                    <span>{label}</span>
                    <span>{pct}</span>
                  </div>
                  <div className="h-3 rounded-full bg-forest-100">
                    <div
                      className="h-3 rounded-full bg-forest-700"
                      style={{ width: pct }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-[2rem] bg-cream-100 p-8">
            <p className="eyebrow">Demonstration impact</p>
            <div className="mt-6 grid grid-cols-2 gap-6">
              {[
                ["42", "community partners"],
                ["138", "project milestones"],
                ["91%", "planned programme allocation"],
                ["6", "focus areas"],
              ].map(([value, label]) => (
                <div key={label}>
                  <p className="font-serif text-4xl font-bold text-forest-900">
                    {value}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">{label}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 border-t border-forest-100 pt-5 text-xs text-slate-500">
              All metrics are fictional demonstration data and do not represent
              real-world activity.
            </p>
          </div>
        </div>
      </section>
      <section className="bg-cream-100 py-20">
        <div className="container-page">
          <SectionHead
            eyebrow="Human stories"
            title="From uncertainty to possibility"
          />
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <article className="card">
              <img
                src="/images/campaign-education.webp"
                alt="A fictional teacher and children sharing a lesson in a welcoming community space"
                width="1440"
                height="960"
                className="aspect-video w-full rounded-2xl object-cover"
                loading="lazy"
              />
              <p className="mt-5 eyebrow">Before → after</p>
              <h3 className="mt-2 font-serif text-2xl font-bold">
                A classroom ready for every learner
              </h3>
              <p className="mt-3 leading-7 text-slate-600">
                A fictional school moves from shared, worn materials to
                individual learning kits and a dependable reading corner.
              </p>
            </article>
            <article className="card">
              <img
                src="/images/campaign-clean-water.webp"
                alt="A fictional community collecting water from a clean public tap"
                width="1440"
                height="960"
                className="aspect-video w-full rounded-2xl object-cover"
                loading="lazy"
              />
              <p className="mt-5 eyebrow">Before → after</p>
              <h3 className="mt-2 font-serif text-2xl font-bold">
                Clean water, closer to home
              </h3>
              <p className="mt-3 leading-7 text-slate-600">
                A demonstration village replaces a long daily water journey with
                a maintained community filtration point.
              </p>
            </article>
          </div>
        </div>
      </section>
      <section className="py-20">
        <div className="container-page">
          <SectionHead
            eyebrow="Accountability"
            title="Trust is earned through transparency"
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              [
                "Milestone reporting",
                "Campaign updates connect resources to specific outcomes.",
              ],
              [
                "Responsible data use",
                "Donor data is handled only for this demonstration experience.",
              ],
              [
                "Honest communication",
                "No fabricated certifications or misleading urgency claims.",
              ],
            ].map(([title, copy]) => (
              <div className="card" key={title}>
                <ShieldCheck className="h-8 text-forest-700" />
                <h3 className="mt-4 text-xl font-bold">{title}</h3>
                <p className="mt-2 leading-7 text-slate-600">{copy}</p>
              </div>
            ))}
          </div>
          <blockquote className="mx-auto mt-14 max-w-4xl text-center">
            <p className="font-serif text-3xl leading-tight text-forest-950">
              “The updates made it easy to understand how each milestone was
              planned and measured.”
            </p>
            <footer className="mt-5 text-sm text-slate-500">
              Meera R., fictional demo testimonial
            </footer>
          </blockquote>
        </div>
      </section>
      <section className="bg-cream-100 py-20">
        <div className="container-page max-w-4xl">
          <SectionHead eyebrow="Frequently asked questions" title="Giving should feel clear" copy="Straight answers about this demonstration platform and its simulated payment flow." />
          <div className="mt-10 space-y-3">
            {[
              ["Is HopeBridge a real NGO?", "No. HopeBridge, its campaigns, metrics and testimonials are fictional demonstration content for a developer portfolio."],
              ["Will I be charged?", "No. The gateway only simulates payment outcomes and never asks for card, UPI or bank credentials."],
              ["Does monthly giving recur?", "No. Monthly frequency demonstrates the checkout experience only; no recurring charge or mandate is created."],
              ["What happens after a successful demo payment?", "The demo transaction is stored once, the fictional campaign total is updated and a printable demonstration receipt is generated."],
            ].map(([question, answer]) => (
              <details className="card" key={question}>
                <summary className="cursor-pointer font-bold text-forest-950">{question}</summary>
                <p className="mt-3 leading-7 text-slate-600">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-forest-800 py-16 text-white">
        <div className="container-page flex flex-col items-center justify-between gap-7 text-center md:flex-row md:text-left">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-gold-500">
              Stay connected
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-white">
              Hope grows when we act together.
            </h2>
            <p className="mt-2 text-forest-100">
              Ask a question or discover a campaign aligned with your values.
            </p>
          </div>
          <div className="flex gap-3">
            <Link className="btn-primary" to="/donate">
              Donate now
            </Link>
            <Link
              className="rounded-full border border-white px-6 py-3 font-bold"
              to="/contact"
            >
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
