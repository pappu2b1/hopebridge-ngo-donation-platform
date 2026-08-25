import { FormEvent, useEffect, useState } from "react";
import {
  BarChart3,
  BookOpenText,
  FileDown,
  FolderHeart,
  Inbox,
  LogOut,
  Menu,
  Settings as SettingsIcon,
  Users,
} from "lucide-react";
import { Link, Navigate, NavLink, Outlet, useNavigate } from "react-router-dom";
import { API_URL, api, Campaign, Donation, money } from "../lib/api";
const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";
export function AdminLogin() {
  const nav = useNavigate();
  const [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      const result = await api<{ token: string }>("/admin/login", {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(f)),
      });
      localStorage.setItem("hopebridge_admin_token", result.token);
      nav("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    }
  }
  return (
    <section className="flex min-h-screen items-center justify-center bg-forest-950 p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-md rounded-3xl bg-white p-8"
      >
        <Link to="/" className="text-xl font-black text-forest-900">
          HopeBridge
        </Link>
        <p className="eyebrow mt-8">Protected admin</p>
        <h1 className="mt-2 font-serif text-4xl font-bold">Welcome back</h1>
        {import.meta.env.VITE_DEMO_MODE === "true" && (
          <div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm">
            <b>Demo credentials</b>
            <br />
            admin@hopebridge.demo
            <br />
            HopeBridgeDemo123!
          </div>
        )}
        <div className="mt-6">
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
        <div className="mt-4">
          <label className="label" htmlFor="password">
            Password
          </label>
          <input
            className="field"
            id="password"
            name="password"
            type="password"
            required
          />
        </div>
        {error && (
          <p role="alert" className="mt-4 text-sm text-red-700">
            {error}
          </p>
        )}
        <button className="btn-primary mt-6 w-full">Log in</button>
      </form>
    </section>
  );
}
const nav = [
  ["Overview", "/admin", BarChart3],
  ["Campaigns", "/admin/campaigns", FolderHeart],
  ["Impact Stories", "/admin/stories", BookOpenText],
  ["Donations", "/admin/donations", Users],
  ["Messages", "/admin/messages", Inbox],
  ["Settings", "/admin/settings", SettingsIcon],
] as const;
export function AdminLayout() {
  const [open, setOpen] = useState(false);
  if (!localStorage.getItem("hopebridge_admin_token"))
    return <Navigate to="/admin/login" />;
  return (
    <div className="min-h-screen bg-slate-100 lg:grid lg:grid-cols-[260px_1fr]">
      <aside
        className={`${open ? "block" : "hidden"} fixed inset-0 z-50 bg-forest-950 p-5 text-white lg:static lg:block`}
      >
        <div className="flex justify-between">
          <Link to="/" className="text-xl font-black">
            HopeBridge
          </Link>
          <button className="lg:hidden" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
        <nav className="mt-10 grid gap-2">
          {nav.map(([label, to, Icon]) => (
            <NavLink
              end={to === "/admin"}
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 font-bold ${isActive ? "bg-gold-500 text-forest-950" : "hover:bg-white/10"}`
              }
            >
              <Icon className="h-5" />
              {label}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={() => {
            localStorage.removeItem("hopebridge_admin_token");
            location.href = "/admin/login";
          }}
          className="mt-10 flex items-center gap-3 px-4 py-3"
        >
          <LogOut />
          Logout
        </button>
      </aside>
      <div>
        <header className="flex h-16 items-center justify-between border-b bg-white px-5">
          <button
            className="lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open admin menu"
          >
            <Menu />
          </button>
          <p className="font-bold">Demo administration · Read-only mode</p>
          <Link className="text-sm font-bold text-forest-800" to="/">
            View site
          </Link>
        </header>
        <main className="p-4 sm:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
export function Dashboard() {
  const [stats, setStats] = useState<any>();
  useEffect(() => {
    api("/admin/dashboard").then(setStats);
  }, []);
  const cards = [
    ["Successful donations", stats?.donations ?? "—"],
    ["Demo funds represented", stats ? money(stats.totalRaised) : "—"],
    ["Campaigns", stats?.campaigns ?? "—"],
    ["New messages", stats?.newMessages ?? "—"],
  ];
  return (
    <>
      <h1 className="font-serif text-3xl font-bold">Dashboard overview</h1>
      <p className="mt-2 text-slate-600">
        A snapshot of fictional demonstration activity.
      </p>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value]) => (
          <div className="card" key={label}>
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-3xl font-black text-forest-900">{value}</p>
          </div>
        ))}
      </div>
    </>
  );
}
export function AdminCampaigns() {
  const [items, setItems] = useState<Campaign[]>([]);
  const [editing, setEditing] = useState<Campaign | null>(null);
  const load = () => api<Campaign[]>("/campaigns?all=true").then(setItems);
  useEffect(() => {
    load();
  }, []);
  async function archive(id: string) {
    await api(`/admin/campaigns/${id}`, { method: "DELETE" });
    load();
  }
  return (
    <>
      <div className="flex justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold">Campaigns</h1>
          <p className="mt-2 text-slate-600">
            Create, publish, edit or archive programmes.
          </p>
        </div>
        <button
          className="btn-primary"
          disabled={DEMO_MODE}
          onClick={() => setEditing({} as Campaign)}
        >
          New campaign
        </button>
      </div>
      {editing && (
        <CampaignForm
          item={editing}
          done={() => {
            setEditing(null);
            load();
          }}
        />
      )}
      <div className="mt-7 overflow-x-auto rounded-2xl bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b">
              <th className="p-4">Campaign</th>
              <th>Status</th>
              <th>Raised</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr className="border-b" key={i._id}>
                <td className="p-4 font-bold">{i.title}</td>
                <td>{i.status}</td>
                <td>{money(i.amountRaised)}</td>
                <td className="p-4">
                  <button
                    className="font-bold text-forest-800"
                    onClick={() => setEditing(i)}
                  >
                    Edit
                  </button>{" "}
                  <button
                    className="ml-4 font-bold text-red-700"
                    disabled={DEMO_MODE}
                    onClick={() => archive(i._id)}
                  >
                    Archive
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && <p className="p-10 text-center">No campaigns yet.</p>}
      </div>
    </>
  );
}
function CampaignForm({ item, done }: { item: Campaign; done: () => void }) {
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body: any = Object.fromEntries(f);
    for (const k of ["targetAmount", "amountRaised", "donorCount"])
      body[k] = Number(body[k]);
    body.impactBreakdown = [];
    body.gallery = [];
    await api(item._id ? `/admin/campaigns/${item._id}` : "/admin/campaigns", {
      method: item._id ? "PUT" : "POST",
      body: JSON.stringify(body),
    });
    done();
  }
  return (
    <form onSubmit={submit} className="card mt-7 grid gap-4 sm:grid-cols-2">
      <h2 className="text-xl font-bold sm:col-span-2">
        {item._id ? "Edit" : "Create"} campaign
      </h2>
      {[
        ["title", "Title"],
        ["slug", "Slug"],
        ["category", "Category"],
        ["coverImage", "Cover image URL"],
        ["targetAmount", "Target amount"],
        ["amountRaised", "Amount raised"],
        ["donorCount", "Donor count"],
        ["urgencyLabel", "Urgency label"],
        ["startDate", "Start date"],
        ["endDate", "End date"],
      ].map(([name, label]) => (
        <label key={name} className="label">
          {label}
          <input
            className="field mt-2"
            name={name}
            type={
              name.includes("Amount") || name === "donorCount"
                ? "number"
                : name.includes("Date")
                  ? "date"
                  : "text"
            }
            defaultValue={
              (item as any)[name]?.slice?.(0, 10) ?? (item as any)[name] ?? ""
            }
            required={!["urgencyLabel"].includes(name)}
          />
        </label>
      ))}
      <label className="label sm:col-span-2">
        Short description
        <textarea
          className="field mt-2"
          name="shortDescription"
          defaultValue={item.shortDescription}
          required
        />
      </label>
      <label className="label sm:col-span-2">
        Full description
        <textarea
          className="field mt-2 min-h-28"
          name="fullDescription"
          defaultValue={item.fullDescription}
          required
        />
      </label>
      <label className="label">
        Status
        <select
          className="field mt-2"
          name="status"
          defaultValue={item.status || "draft"}
        >
          <option>draft</option>
          <option>published</option>
          <option>archived</option>
        </select>
      </label>
      <div className="flex items-end gap-3">
        <button className="btn-primary" disabled={DEMO_MODE}>Save</button>
        <button type="button" onClick={done}>
          Cancel
        </button>
      </div>
    </form>
  );
}
export function Donations() {
  const [items, setItems] = useState<Donation[]>([]);
  const [search, setSearch] = useState("");
  const [state, setState] = useState("");
  useEffect(() => {
    api<Donation[]>(
      `/admin/donations?search=${encodeURIComponent(search)}&paymentState=${state}`,
    ).then(setItems);
  }, [search, state]);
  return (
    <>
      <div className="flex flex-wrap justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold">Donation records</h1>
          <p className="mt-2 text-slate-600">
            All records are demo-mode transactions.
          </p>
        </div>
        <a
          className="btn-secondary"
          href={`${API_URL}/admin/donations.csv`}
          onClick={(e) => {
            e.preventDefault();
            fetch(`${API_URL}/admin/donations.csv`, {
              headers: {
                Authorization: `Bearer ${localStorage.getItem("hopebridge_admin_token")}`,
              },
            })
              .then((r) => r.blob())
              .then((b) => {
                const a = document.createElement("a");
                a.href = URL.createObjectURL(b);
                a.download = "hopebridge-donations.csv";
                a.click();
              });
          }}
        >
          <FileDown className="mr-2" />
          Export CSV
        </a>
      </div>
      <div className="mt-6 flex gap-3">
        <input
          className="field"
          placeholder="Search donor, email or transaction"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="field max-w-48"
          value={state}
          onChange={(e) => setState(e.target.value)}
        >
          <option value="">All states</option>
          <option>successful</option>
          <option>processing</option>
          <option>failed</option>
          <option>cancelled</option>
        </select>
      </div>
      <div className="mt-6 overflow-x-auto rounded-2xl bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th className="p-4">Donor</th>
              <th>Campaign</th>
              <th>Amount</th>
              <th>State</th>
              <th>Transaction</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr className="border-t" key={i._id}>
                <td className="p-4">
                  <b>{i.anonymous ? "Anonymous" : i.donorName}</b>
                  <br />
                  {i.email}
                </td>
                <td>
                  {typeof i.campaign === "string" ? "—" : i.campaign.title}
                </td>
                <td>{money(i.amount)}</td>
                <td>{i.paymentState}</td>
                <td className="p-4">{i.transactionId || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
export function Messages() {
  const [items, setItems] = useState<any[]>([]);
  const load = () => api<any[]>("/admin/contacts").then(setItems);
  useEffect(() => {
    load();
  }, []);
  async function update(id: string, status: string) {
    await api(`/admin/contacts/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    load();
  }
  return (
    <>
      <h1 className="font-serif text-3xl font-bold">Contact messages</h1>
      <div className="mt-7 grid gap-4">
        {items.map((i) => (
          <article className="card" key={i._id}>
            <div className="flex flex-wrap justify-between">
              <div>
                <h2 className="font-bold">{i.subject}</h2>
                <p className="text-sm">
                  {i.name} · {i.email}
                </p>
              </div>
              <select
                className="field max-w-36"
                value={i.status}
                disabled={DEMO_MODE}
                onChange={(e) => update(i._id, e.target.value)}
              >
                <option>new</option>
                <option>read</option>
                <option>resolved</option>
              </select>
            </div>
            <p className="mt-4 text-slate-600">{i.message}</p>
          </article>
        ))}
        {!items.length && <p className="card text-center">No messages.</p>}
      </div>
    </>
  );
}
export function SettingsPage() {
  const [saved, setSaved] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body: any = Object.fromEntries(new FormData(e.currentTarget));
    body.suggestedAmounts = body.suggestedAmounts.split(",").map(Number);
    await api("/admin/settings", { method: "PUT", body: JSON.stringify(body) });
    setSaved("Settings saved.");
  }
  return (
    <>
      <h1 className="font-serif text-3xl font-bold">NGO settings</h1>
      <form className="card mt-7 max-w-2xl space-y-4" onSubmit={submit}>
        {[
          ["ngoName", "NGO name"],
          ["tagline", "Tagline"],
          ["email", "Contact email"],
          ["phone", "Phone"],
          ["address", "Address"],
          ["suggestedAmounts", "Suggested amounts (comma separated)"],
        ].map(([name, label]) => (
          <label className="label" key={name}>
            {label}
            <input
              className="field mt-2"
              name={name}
              required
              defaultValue={
                name === "suggestedAmounts" ? "500,1000,2500,5000" : ""
              }
            />
          </label>
        ))}
        <button className="btn-primary" disabled={DEMO_MODE}>Save settings</button>
        <p role="status">{saved}</p>
      </form>
    </>
  );
}
