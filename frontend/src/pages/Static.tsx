import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { SectionHead } from "../components/UI";
export function ImpactStories() {
  const stories = [
    [
      "A library becomes a daily habit",
      "A demonstration reading programme supports 180 children with levelled books, weekly reading circles and local mentors.",
      "/images/impact-community-library.webp",
    ],
    [
      "Care arrives closer to home",
      "A fictional mobile clinic route makes preventive checks easier for remote households.",
      "/images/impact-mobile-health.webp",
    ],
    [
      "Skills become livelihoods",
      "A demonstration women-led collective turns practical training into stable household income.",
      "/images/impact-livelihoods.webp",
    ],
    [
      "A community rebuilds together",
      "A fictional relief programme moves from emergency kits to resilient home repairs.",
      "/images/campaign-disaster-relief.webp",
    ],
  ];
  return (
    <section className="py-18">
      <div className="container-page">
        <SectionHead
          level="h1"
          eyebrow="Impact stories"
          title="Progress is personal"
          copy="These fictional stories demonstrate how transparent programme updates can connect contributions with human outcomes."
        />
        <div className="mt-12 grid gap-7 md:grid-cols-2">
          {stories.map(([title, copy, image]) => (
            <article className="card p-0 overflow-hidden" key={title}>
              <img
                src={image}
                alt={`Fictional community scene accompanying “${title}”`}
                className="aspect-[3/2] w-full object-cover"
                width="1440"
                height="960"
                loading="lazy"
              />
              <div className="p-6">
                <p className="eyebrow">Demonstration story</p>
                <h2 className="mt-2 font-serif text-3xl font-bold">{title}</h2>
                <p className="mt-3 leading-7 text-slate-600">{copy}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
export function About() {
  return (
    <>
      <section className="bg-cream-100 py-20">
        <div className="container-page max-w-4xl text-center">
          <p className="eyebrow">About HopeBridge</p>
          <h1 className="section-title">
            A bridge between generosity and accountable action
          </h1>
          <p className="mt-6 text-lg leading-8 text-slate-600">
            HopeBridge is a fictional NGO identity created for this full-stack
            portfolio demonstration. It illustrates how a real organisation
            could communicate responsibly, guide donors clearly and report
            against milestones.
          </p>
        </div>
      </section>
      <section className="py-16">
        <div className="container-page grid gap-6 md:grid-cols-3">
          {[
            [
              "Our mission",
              "Make responsible giving understandable, accessible and connected to outcomes.",
            ],
            [
              "Our approach",
              "Work through local partners, specific milestones and transparent programme allocation.",
            ],
            [
              "Our promise",
              "Communicate honestly without fabricated claims, pressure tactics or hidden payment behaviour.",
            ],
          ].map(([title, copy]) => (
            <div className="card" key={title}>
              <h2 className="font-serif text-2xl font-bold">{title}</h2>
              <p className="mt-3 leading-7 text-slate-600">{copy}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
export function ContactPage() {
  const [state, setState] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("Sending…");
    const form = e.currentTarget;
    const f = new FormData(form);
    try {
      await api("/contact", {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(f)),
      });
      setState("Thank you — your demonstration message has been received.");
      form.reset();
    } catch (err) {
      setState(err instanceof Error ? err.message : "Unable to send message");
    }
  }
  return (
    <section className="py-18">
      <div className="container-page grid gap-12 lg:grid-cols-2">
        <div>
          <p className="eyebrow">Contact us</p>
          <h1 className="section-title">Let’s start a helpful conversation</h1>
          <p className="mt-5 text-lg leading-8 text-slate-600">
            Questions about a campaign or this demo platform? Send a message and
            it will appear in the admin dashboard.
          </p>
          <div className="mt-8 text-sm leading-7">
            <b>Demo email</b>
            <br />
            hello@hopebridge.demo
            <br />
            <br />
            <b>Demo office</b>
            <br />
            Bengaluru, India
          </div>
        </div>
        <form className="card space-y-5" onSubmit={submit}>
          <div>
            <label className="label" htmlFor="name">
              Name
            </label>
            <input
              className="field"
              id="name"
              name="name"
              required
              minLength={2}
            />
          </div>
          <div>
            <label className="label" htmlFor="email">
              Email
            </label>
            <input
              className="field"
              id="email"
              name="email"
              type="email"
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="subject">
              Subject
            </label>
            <input
              className="field"
              id="subject"
              name="subject"
              required
              minLength={3}
            />
          </div>
          <div>
            <label className="label" htmlFor="message">
              Message
            </label>
            <textarea
              className="field min-h-36"
              id="message"
              name="message"
              required
              minLength={10}
            />
          </div>
          <button className="btn-primary w-full">Send message</button>
          <p role="status" className="text-sm text-forest-800">
            {state}
          </p>
        </form>
      </div>
    </section>
  );
}
export function Legal({ type }: { type: "privacy" | "terms" }) {
  return (
    <section className="py-18">
      <article className="container-page max-w-3xl prose">
        <p className="eyebrow">Last updated 24 August 2026</p>
        <h1 className="section-title">
          {type === "privacy" ? "Privacy policy" : "Terms and conditions"}
        </h1>
        <p className="mt-6 leading-8 text-slate-600">
          This portfolio application is a demonstration. It does not represent a
          registered NGO and does not process real payments.
        </p>
        {(type === "privacy"
          ? [
              [
                "Data we collect",
                "The demo may store information you submit in donation and contact forms in the configured MongoDB database. Do not enter sensitive or real payment information.",
              ],
              [
                "How data is used",
                "Submitted data supports demonstration receipts, administration workflows and contact-message management.",
              ],
              [
                "Your choices",
                "A deployment operator should provide a deletion contact and retention policy before using this project with real personal data.",
              ],
            ]
          : [
              [
                "Demo-only service",
                "All campaigns, donations, testimonials and impact figures are fictional demonstration content. No recurring charge occurs.",
              ],
              [
                "Acceptable use",
                "Do not use the platform to submit unlawful, harmful or sensitive data.",
              ],
              [
                "Limitations",
                "The software is provided for portfolio demonstration without warranties. Production use requires legal, security and payment-provider review.",
              ],
            ]
        ).map(([title, copy]) => (
          <section className="mt-8" key={title}>
            <h2 className="text-2xl font-bold">{title}</h2>
            <p className="mt-3 leading-8 text-slate-600">{copy}</p>
          </section>
        ))}
      </article>
    </section>
  );
}
export function NotFound() {
  return (
    <section className="container-page py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="section-title">This bridge doesn’t lead anywhere.</h1>
      <p className="mt-4 text-slate-600">
        The page may have moved or the address may be incorrect.
      </p>
      <Link className="btn-primary mt-8" to="/">
        Return home
      </Link>
    </section>
  );
}
