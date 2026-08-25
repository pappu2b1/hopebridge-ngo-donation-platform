import { FormEvent, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, CheckCircle2, LoaderCircle, LockKeyhole } from "lucide-react";
import { api, Campaign, Donation, money } from "../lib/api";
const amounts = [500, 1000, 2500, 5000];
export function Donate() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [amount, setAmount] = useState(1000);
  const [frequency, setFrequency] = useState<"one-time" | "monthly">(
    "one-time",
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    api<Campaign[]>("/campaigns").then(setCampaigns);
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    const body = {
      idempotencyKey: crypto.randomUUID(),
      campaign: f.get("campaign"),
      frequency,
      amount,
      donorName: f.get("donorName"),
      email: f.get("email"),
      phone: f.get("phone"),
      message: f.get("message") || undefined,
      anonymous: f.get("anonymous") === "on",
      consent: f.get("consent") === "on",
    };
    try {
      const d = await api<Donation>("/donations", {
        method: "POST",
        body: JSON.stringify(body),
      });
      sessionStorage.setItem(`donation_${d._id}`, JSON.stringify(d));
      nav(`/payment/${d._id}`);
    } catch (err: any) {
      setError(
        err.data?.errors
          ? Object.values(err.data.errors).flat().join(" ")
          : err.message,
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="bg-cream-100 py-14">
      <div className="container-page">
        <div className="mb-8 text-center">
          <p className="eyebrow">Secure demonstration checkout</p>
          <h1 className="section-title">
            Turn intention into measurable change
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            Demo Payment — No Real Money Will Be Charged. Never enter real card
            or bank details.
          </p>
        </div>
        <form
          onSubmit={submit}
          className="grid items-start gap-8 lg:grid-cols-[1fr_380px]"
        >
          <div className="card space-y-7">
            <fieldset>
              <legend className="label">Donation frequency</legend>
              <div className="grid grid-cols-2 gap-3">
                {(["one-time", "monthly"] as const).map((v) => (
                  <button
                    type="button"
                    key={v}
                    onClick={() => setFrequency(v)}
                    className={`rounded-xl border-2 px-4 py-3 font-bold ${frequency === v ? "border-forest-800 bg-forest-100" : "border-slate-200"}`}
                  >
                    {v === "one-time" ? "One-time" : "Monthly (demo)"}
                  </button>
                ))}
              </div>
              {frequency === "monthly" && (
                <p className="mt-3 text-sm text-slate-600">
                  Monthly donations are simulated only. No recurring charge will
                  occur.
                </p>
              )}
            </fieldset>
            <fieldset>
              <legend className="label">Choose an amount</legend>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {amounts.map((v) => (
                  <button
                    type="button"
                    key={v}
                    onClick={() => setAmount(v)}
                    className={`rounded-xl border-2 py-3 font-bold ${amount === v ? "border-gold-500 bg-amber-50" : "border-slate-200"}`}
                  >
                    {money(v)}
                  </button>
                ))}
              </div>
              <label className="label mt-4" htmlFor="custom">
                Custom amount (minimum ₹100)
              </label>
              <input
                id="custom"
                className="field"
                type="number"
                min="100"
                max="1000000"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
              />
            </fieldset>
            <div>
              <label className="label" htmlFor="campaign">
                Campaign
              </label>
              <select
                id="campaign"
                name="campaign"
                className="field"
                required
                defaultValue={params.get("campaign") || ""}
              >
                <option value="" disabled>
                  Select a campaign
                </option>
                {campaigns.map((c) => (
                  <option value={c._id} key={c._id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="donorName">
                  Full name
                </label>
                <input
                  className="field"
                  id="donorName"
                  name="donorName"
                  required
                  minLength={2}
                />
              </div>
              <div>
                <label className="label" htmlFor="email">
                  Email address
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
                <label className="label" htmlFor="phone">
                  Phone number
                </label>
                <input
                  className="field"
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  pattern="[+0-9 ()-]{7,20}"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="message">
                  Message (optional)
                </label>
                <textarea
                  className="field"
                  id="message"
                  name="message"
                  maxLength={500}
                />
              </div>
            </div>
            <label className="flex items-start gap-3">
              <input
                className="mt-1 h-5 w-5"
                type="checkbox"
                name="anonymous"
              />
              <span>
                <b>Make my donation anonymous</b>
                <br />
                <span className="text-sm text-slate-600">
                  Your details remain in the private demo record, but your name
                  would not appear publicly.
                </span>
              </span>
            </label>
            <label className="flex items-start gap-3">
              <input
                className="mt-1 h-5 w-5"
                type="checkbox"
                name="consent"
                required
              />
              <span className="text-sm">
                I understand this is a demonstration and consent to storing this
                submission in the configured demo database.
              </span>
            </label>
            {error && (
              <div
                role="alert"
                className="flex gap-2 rounded-xl bg-red-50 p-4 text-red-800"
              >
                <AlertCircle className="shrink-0" />
                {error}
              </div>
            )}
          </div>
          <aside className="card lg:sticky lg:top-24">
            <h2 className="text-xl font-bold">Donation summary</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt>Frequency</dt>
                <dd className="font-bold capitalize">{frequency}</dd>
              </div>
              <div className="flex justify-between border-t pt-4 text-lg">
                <dt>Total</dt>
                <dd className="font-black text-forest-900">{money(amount)}</dd>
              </div>
            </dl>
            <div className="mt-5 rounded-xl bg-forest-100 p-4 text-sm leading-6 text-forest-900">
              <CheckCircle2 className="mb-2" />
              ₹1,000 could provide nutritious meals for a family for a week
              (illustrative demo impact).
            </div>
            <button
              className="btn-primary mt-6 w-full"
              disabled={busy || amount < 100}
            >
              {busy ? "Preparing demo payment…" : "Continue to demo payment"}
            </button>
            <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-slate-500">
              <LockKeyhole className="h-4" />
              No payment credentials required
            </p>
          </aside>
        </form>
      </div>
    </section>
  );
}
export function Payment() {
  const { id } = useParamsSafe();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const donation = JSON.parse(
    sessionStorage.getItem(`donation_${id}`) || "null",
  ) as Donation | null;
  async function pay(outcome: "success" | "failed" | "cancelled") {
    setBusy(true);
    try {
      const d = await api<Donation>(`/donations/${id}/payment`, {
        method: "POST",
        body: JSON.stringify({ outcome }),
      });
      sessionStorage.setItem(`donation_${id}`, JSON.stringify(d));
      nav(
        outcome === "success"
          ? `/payment-status/success?transaction=${d.transactionId}`
          : `/payment-status/${outcome}?donation=${id}`,
      );
    } catch {
      nav(`/payment-status/failed?donation=${id}`);
    }
  }
  if (!donation)
    return (
      <div className="container-page py-24 text-center">
        <h1 className="section-title">Donation session not found</h1>
        <a className="btn-primary mt-6" href="/donate">
          Start again
        </a>
      </div>
    );
  return (
    <section className="bg-cream-100 py-20">
      <div className="container-page max-w-xl">
        <div className="card text-center">
          <p className="eyebrow">Demo payment gateway</p>
          <h1 className="mt-3 font-serif text-4xl font-bold">
            Choose a test outcome
          </h1>
          <div className="my-7 rounded-2xl bg-forest-950 p-6 text-white">
            <p className="text-sm text-forest-100">Demo amount</p>
            <p className="mt-1 text-4xl font-black text-white">
              {money(donation.amount)}
            </p>
          </div>
          <p className="rounded-xl bg-amber-50 p-4 font-bold text-amber-900">
            Demo Payment — No Real Money Will Be Charged.
          </p>
          <div className="mt-7 grid gap-3">
            <button
              disabled={busy}
              onClick={() => pay("success")}
              className="btn-primary"
            >
              Simulate Successful Payment
            </button>
            <button
              disabled={busy}
              onClick={() => pay("failed")}
              className="btn-secondary"
            >
              Simulate Failed Payment
            </button>
            <button
              disabled={busy}
              onClick={() => pay("cancelled")}
              className="min-h-12 font-bold text-slate-600"
            >
              Cancel Payment
            </button>
          </div>
          <p className="mt-5 text-xs text-slate-500">
            Processing is simulated while your selection is saved. Do not enter
            any financial details.
          </p>
        </div>
      </div>
    </section>
  );
}
function useParamsSafe() {
  const path = location.pathname.split("/");
  return { id: path[path.length - 1] };
}
export function PaymentStatus() {
  const status = location.pathname.split("/").pop() as
    "success" | "failed" | "cancelled" | "processing";
  const [q] = useSearchParams();
  const transaction = q.get("transaction");
  const donation = q.get("donation");
  const ok = status === "success";
  const processing = status === "processing";
  return (
    <section className="py-24">
      <div className="container-page max-w-xl text-center">
        <div
          className={`mx-auto flex h-18 w-18 items-center justify-center rounded-full ${ok || processing ? "bg-forest-100 text-forest-800" : "bg-red-50 text-red-700"}`}
        >
          {processing ? (
            <LoaderCircle className="h-10 w-10 animate-spin motion-reduce:animate-none" />
          ) : ok ? (
            <CheckCircle2 className="h-10 w-10" />
          ) : (
            <AlertCircle className="h-10 w-10" />
          )}
        </div>
        <p className="eyebrow mt-6">Payment {status}</p>
        <h1 className="section-title">
          {ok
            ? "Your demo contribution is recorded."
            : processing
              ? "Your demo payment is processing."
            : status === "cancelled"
              ? "Payment was cancelled."
              : "The simulated payment failed."}
        </h1>
        <p className="mt-5 text-slate-600">
          {ok
            ? `Demo transaction ${transaction}. No real money was charged.`
            : processing
              ? "No real payment is occurring. This demonstration state can be safely closed or restarted."
            : "No money was charged. You can retry the same donation or return to checkout."}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {ok && transaction ? (
            <a className="btn-primary" href={`/receipt/${transaction}`}>
              View donation receipt
            </a>
          ) : !processing ? (
            <a className="btn-primary" href={`/payment/${donation}`}>
              Retry payment
            </a>
          ) : null}
          <a className="btn-secondary" href="/campaigns">
            Explore campaigns
          </a>
        </div>
      </div>
    </section>
  );
}
export function Receipt() {
  const transaction = location.pathname.split("/").pop();
  const [item, setItem] = useState<Donation | null | undefined>();
  useEffect(() => {
    api<Donation>(`/donations/${transaction}/receipt`)
      .then(setItem)
      .catch(() => setItem(null));
  }, [transaction]);
  if (item === undefined)
    return <p className="p-20 text-center">Loading receipt…</p>;
  if (!item)
    return (
      <section className="container-page py-24 text-center">
        <h1 className="section-title">Receipt not found</h1>
        <p className="mt-4 text-slate-600">This demo transaction may be invalid or incomplete.</p>
        <a className="btn-primary mt-7" href="/donate">Start a demo donation</a>
      </section>
    );
  const campaign =
    typeof item.campaign === "string" ? "Campaign" : item.campaign.title;
  return (
    <section className="py-16">
      <div className="container-page max-w-2xl">
        <article className="card" id="receipt">
          <div className="flex flex-wrap justify-between gap-5 border-b pb-6">
            <div>
              <p className="text-2xl font-black text-forest-900">HopeBridge</p>
              <p className="text-sm">Demo donation receipt</p>
            </div>
            <div className="text-right">
              <b>{item.receiptNumber}</b>
              <p className="text-sm">
                {new Date(item.createdAt).toLocaleDateString("en-IN")}
              </p>
            </div>
          </div>
          <p className="my-6 rounded-xl bg-amber-50 p-4 text-center font-bold text-amber-900">
            DEMO RECEIPT — NO REAL MONEY WAS CHARGED
          </p>
          <dl className="grid grid-cols-2 gap-5 text-sm">
            <div>
              <dt className="text-slate-500">Donor</dt>
              <dd className="font-bold">
                {item.anonymous ? "Anonymous donor" : item.donorName}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Amount</dt>
              <dd className="font-bold">{money(item.amount)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Campaign</dt>
              <dd className="font-bold">{campaign}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Frequency</dt>
              <dd className="font-bold">{item.frequency} (demo)</dd>
            </div>
            <div>
              <dt className="text-slate-500">Transaction ID</dt>
              <dd className="break-all font-bold">{item.transactionId}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Payment mode</dt>
              <dd className="font-bold uppercase">{item.paymentMode}</dd>
            </div>
          </dl>
          <p className="mt-8 border-t pt-5 text-xs text-slate-500">
            This receipt has no tax or financial value. HopeBridge is a
            fictional portfolio project.
          </p>
        </article>
        <button
          className="btn-primary mt-6 w-full print:hidden"
          onClick={() => window.print()}
        >
          Print / Save as PDF
        </button>
      </div>
    </section>
  );
}
