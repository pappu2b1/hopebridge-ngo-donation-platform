import { FormEvent, useEffect, useState } from "react";
import { api, localDemoImage } from "../lib/api";

type Story = {
  _id?: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  image: string;
  beforeLabel?: string;
  afterLabel?: string;
  featured: boolean;
  status: "draft" | "published" | "archived";
};

const blank: Story = { title: "", slug: "", excerpt: "", body: "", image: "/images/impact-community-library.webp", featured: false, status: "draft" };
const demoMode = import.meta.env.VITE_DEMO_MODE === "true";

export function AdminStories() {
  const [stories, setStories] = useState<Story[]>([]);
  const [editing, setEditing] = useState<Story | null>(null);
  const [feedback, setFeedback] = useState("");
  const load = () => api<Story[]>("/admin/stories").then(setStories).catch((error: Error) => setFeedback(error.message));
  useEffect(() => { load(); }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (demoMode) return setFeedback("Public demo mode is read-only. Use a private local environment to save story changes.");
    const form = new FormData(event.currentTarget);
    const body = { ...Object.fromEntries(form), featured: form.get("featured") === "on" };
    try {
      await api(editing?._id ? `/admin/stories/${editing._id}` : "/admin/stories", { method: editing?._id ? "PUT" : "POST", body: JSON.stringify(body) });
      setFeedback("Impact story saved."); setEditing(null); load();
    } catch (error) { setFeedback(error instanceof Error ? error.message : "Unable to save story"); }
  }

  return <>
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><h1 className="font-serif text-3xl font-bold">Impact stories</h1><p className="mt-2 text-slate-600">Draft, preview and publish measurable before-and-after narratives.</p></div>
      <button className="btn-primary" onClick={() => setEditing(blank)}>Open new-story editor</button>
    </div>
    {demoMode && <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm font-semibold text-amber-900">Read-only public demo: story editing is displayed for portfolio review, but saving is disabled.</p>}
    <p role="status" className="mt-3 text-sm text-forest-800">{feedback}</p>
    {editing && <form onSubmit={save} className="card mt-6 grid gap-4 sm:grid-cols-2">
      <h2 className="text-xl font-bold sm:col-span-2">{editing._id ? "Edit" : "Create"} impact story</h2>
      {[["title","Title"],["slug","Slug"],["image","Local image path"],["beforeLabel","Before label"],["afterLabel","After label"]].map(([name,label]) => <label className="label" key={name}>{label}<input className="field mt-2" name={name} required={["title","slug","image"].includes(name)} defaultValue={editing[name as keyof Story] as string}/></label>)}
      <label className="label sm:col-span-2">Excerpt<textarea className="field mt-2" name="excerpt" required minLength={10} defaultValue={editing.excerpt}/></label>
      <label className="label sm:col-span-2">Story body<textarea className="field mt-2 min-h-40" name="body" required minLength={20} defaultValue={editing.body}/></label>
      <label className="label">Status<select className="field mt-2" name="status" defaultValue={editing.status}><option>draft</option><option>published</option><option>archived</option></select></label>
      <label className="flex items-center gap-3 font-bold"><input type="checkbox" name="featured" defaultChecked={editing.featured}/> Featured story</label>
      <div className="flex gap-3 sm:col-span-2"><button className="btn-primary" disabled={demoMode}>Save story</button><button type="button" onClick={() => setEditing(null)}>Cancel</button></div>
    </form>}
    <div className="mt-7 grid gap-4 md:grid-cols-2">{stories.map(story => <article className="card" key={story._id}><div className="flex gap-4"><img src={localDemoImage(story.image)} alt={`Visual preview for ${story.title}`} className="h-24 w-24 rounded-xl object-cover" width="96" height="96"/><div><span className="text-xs font-bold uppercase text-gold-600">{story.status}</span><h2 className="mt-1 text-xl font-bold">{story.title}</h2><p className="mt-1 text-sm text-slate-600">{story.excerpt}</p><button className="mt-3 font-bold text-forest-800" onClick={() => setEditing(story)}>Review editor</button></div></div></article>)}</div>
  </>;
}
