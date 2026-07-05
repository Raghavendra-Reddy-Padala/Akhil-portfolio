import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useCallback } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { fbAuth, fbDb } from "@/lib/firebase";
import { uploadToCloudinary, type UploadEvent } from "@/lib/cloudinary";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Akhil Vennala" }, { name: "robots", content: "noindex" }] }),
  component: AdminPage,
});

type Category = { id: string; name: string; slug: string; order: number };
type ImageDoc = {
  id: string;
  categoryId: string;
  categorySlug: string;
  title: string;
  url: string;
  publicId: string;
  createdAt?: unknown;
};

// -------- seed defaults --------
const SEED_CATEGORIES = [
  "Weddings", "Candid", "Corporate", "Product", "Food", "Fashion", "Events",
];

// -------- progress task model --------
export type TaskStage = "queued" | "resizing" | "uploading" | "saving" | "done" | "error";
export type Task = { id: string; label: string; stage: TaskStage; pct: number; error?: string };
type Patch = (id: string, upd: Partial<Task>) => void;

async function seedFromDefaults(
  addTask: (t: Task) => void,
  patch: Patch
) {
  const db = await fbDb();
  const catsSnap = await getDocs(collection(db, "categories"));
  const existing = new Map(catsSnap.docs.map((d) => [(d.data() as any).slug, d.id]));

  const batch = writeBatch(db);
  const catIdBySlug = new Map<string, string>(existing);

  SEED_CATEGORIES.forEach((name, i) => {
    const slug = name.toLowerCase();
    if (!catIdBySlug.has(slug)) {
      const ref = doc(collection(db, "categories"));
      batch.set(ref, { name, slug, order: i });
      catIdBySlug.set(slug, ref.id);
    }
  });
  await batch.commit();

  // Skip seed items that already exist (matched by title + categorySlug).
  const imgSnap = await getDocs(collection(db, "images"));
  const existingKeys = new Set(
    imgSnap.docs.map((d) => {
      const x = d.data() as any;
      return `${x.categorySlug}::${x.title}`;
    })
  );


  const modules = import.meta.glob("../assets/*.jpg", { eager: true, as: "url" }) as Record<string, string>;
  const asset = (name: string): string | null => {
    const key = Object.keys(modules).find((k) => k.endsWith(`/${name}.jpg`));
    return key ? modules[key] : null;
  };
  const seedImages: { slug: string; title: string; file: string }[] = [
    { slug: "weddings", title: "Golden Hour Vows", file: "hero" },
    { slug: "weddings", title: "Traditional Ceremony", file: "wedding2" },
    { slug: "weddings", title: "In the Field", file: "hero2" },
    { slug: "weddings", title: "The Braid", file: "journal" },
    { slug: "fashion", title: "Lehenga Editorial", file: "story2" },
    { slug: "fashion", title: "Denim Story", file: "portfolio" },
    { slug: "fashion", title: "Kalanjali Silks", file: "fashion1" },
    { slug: "candid", title: "Beach Laughter", file: "story1" },
    { slug: "candid", title: "Children of Light", file: "candid1" },
    { slug: "corporate", title: "Annual Meet", file: "corporate1" },
    { slug: "events", title: "Sangeet Night", file: "experience" },
    { slug: "events", title: "Birthday Glow", file: "event1" },
    { slug: "product", title: "Aunty Pickles", file: "product1" },
    { slug: "food", title: "The Thali", file: "food1" },
  ];

  let count = 0;
  for (let i = 0; i < seedImages.length; i++) {
    const it = seedImages[i];
    const localUrl = asset(it.file);
    const catId = catIdBySlug.get(it.slug);
    if (!localUrl || !catId) continue;
    if (existingKeys.has(`${it.slug}::${it.title}`)) continue;

    const taskId = `seed-${it.file}`;
    addTask({ id: taskId, label: `${it.title} · ${it.slug}`, stage: "queued", pct: 0 });

    try {
      // Load via <img> (bypasses CORS), then draw to canvas -> JPEG blob -> File
      patch(taskId, { stage: "resizing", pct: 10 });
      const img = new Image();
      img.src = localUrl;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas 2d unavailable");
      ctx.drawImage(img, 0, 0);
      const blob: Blob = await new Promise((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode failed"))), "image/jpeg", 0.9)
      );
      const file = new File([blob], `${it.file}.jpg`, { type: "image/jpeg" });

      const res = await uploadToCloudinary(file, (ev) =>
        patch(taskId, { stage: ev.stage, pct: ev.pct })
      );

      patch(taskId, { stage: "saving", pct: 100 });
      await addDoc(collection(db, "images"), {
        categoryId: catId,
        categorySlug: it.slug,
        title: it.title,
        url: res.secure_url,
        publicId: res.public_id,
        width: res.width,
        height: res.height,
        bytes: res.bytes,
        createdAt: serverTimestamp(),
      });
      patch(taskId, { stage: "done", pct: 100 });
      count++;
    } catch (e: any) {
      patch(taskId, { stage: "error", pct: 0, error: e?.message ?? String(e) });
    }
  }
  return { categoriesSeeded: true, imagesSeeded: count };
}

// -------- page --------
function AdminPage() {
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    let unsub = () => {};
    fbAuth().then((auth) => {
      unsub = onAuthStateChanged(auth, (u) => setUser(u));
    });
    return () => unsub();
  }, []);

  if (user === undefined) {
    return <div className="mx-auto max-w-lg px-6 py-24 text-center text-ink/60 text-sm tracking-widest-2 uppercase">Loading…</div>;
  }
  if (!user) return <LoginForm />;
  return <Dashboard user={user} />;
}

function LoginForm() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const auth = await fbAuth();
      await signInWithEmailAndPassword(auth, email, pw);
    } catch (e: any) {
      setErr(e?.message ?? "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-6 py-24">
      <h1 className="font-display text-3xl uppercase tracking-widest-2 text-ink text-center">Admin</h1>
      <p className="mt-2 font-script text-2xl text-ink/70 text-center">sign in</p>
      <form onSubmit={submit} className="mt-10 space-y-4">
        <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)}
          className="w-full border border-ink/20 bg-cream px-4 py-3 text-sm focus:outline-none focus:border-ink" />
        <input type="password" required placeholder="Password" value={pw} onChange={(e) => setPw(e.target.value)}
          className="w-full border border-ink/20 bg-cream px-4 py-3 text-sm focus:outline-none focus:border-ink" />
        {err && <p className="text-xs text-red-700">{err}</p>}
        <button disabled={busy} className="w-full border border-ink px-6 py-3 text-xs tracking-widest-2 uppercase hover:bg-ink hover:text-cream transition disabled:opacity-50">
          {busy ? "Signing in…" : "Sign In"}
        </button>
      </form>
      <p className="mt-6 text-xs text-ink/50 text-center">
        Enable Email/Password in Firebase Auth and create your admin user in the Firebase Console.
      </p>
    </div>
  );
}

function Dashboard({ user }: { user: User }) {
  const [cats, setCats] = useState<Category[]>([]);
  const [images, setImages] = useState<ImageDoc[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [running, setRunning] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const addTask = useCallback((t: Task) => setTasks((prev) => [...prev, t]), []);
  const patchTask = useCallback<Patch>((id, upd) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...upd } : t))), []);
  const clearTasks = useCallback(() => setTasks([]), []);

  useEffect(() => {
    let u1 = () => {}, u2 = () => {};
    (async () => {
      const db = await fbDb();
      u1 = onSnapshot(query(collection(db, "categories"), orderBy("order")), (s) => {
        setCats(s.docs.map((d) => ({ id: d.id, ...(d.data() as any) })));
      });
      u2 = onSnapshot(query(collection(db, "images"), orderBy("createdAt", "desc")), (s) => {
        setImages(s.docs.map((d) => ({ id: d.id, ...(d.data() as any) })));
      });
    })();
    return () => { u1(); u2(); };
  }, []);

  const doSeed = async () => {
    if (running) return;
    setBanner(null); clearTasks(); setRunning(true);
    try {
      await seedFromDefaults(addTask, patchTask);
      setBanner("Seed complete.");
    } catch (e: any) {
      setBanner("Error: " + (e?.message ?? String(e)));
    } finally { setRunning(false); }
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-ink/10">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Admin</h1>
          <p className="text-sm text-ink/60">Signed in as {user.email}</p>
        </div>
        <div className="flex gap-2">
          <button disabled={running} onClick={doSeed} className="rounded-md border border-ink/20 px-3 py-1.5 text-sm hover:bg-ink/5 disabled:opacity-50">Seed defaults</button>
          <button onClick={async () => signOut(await fbAuth())} className="rounded-md bg-ink text-cream px-3 py-1.5 text-sm hover:bg-ink/90">Sign out</button>
        </div>
      </header>
      {banner && <p className="mt-3 text-sm text-ink/70">{banner}</p>}

      <ProgressPanel tasks={tasks} onClear={clearTasks} running={running} />

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-ink">Categories</h2>
        <CategoryManager cats={cats} />
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-ink">Upload Images</h2>
        <Uploader cats={cats} addTask={addTask} patch={patchTask} setRunning={setRunning} running={running} />
      </section>

      <section className="mt-10">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold text-ink">Library</h2>
          <span className="text-sm text-ink/50">{images.length} image{images.length === 1 ? "" : "s"}</span>
        </div>
        <ImageGrid images={images} cats={cats} />
      </section>
    </div>
  );
}

function CategoryManager({ cats }: { cats: Category[] }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) return;
    setBusy(true);
    try {
      const db = await fbDb();
      await addDoc(collection(db, "categories"), {
        name: n,
        slug: n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
        order: cats.length,
      });
      setName("");
    } finally { setBusy(false); }
  };

  const remove = async (c: Category) => {
    if (!confirm(`Delete category "${c.name}"? Images inside will be unlinked but not deleted.`)) return;
    const db = await fbDb();
    await deleteDoc(doc(db, "categories", c.id));
  };

  return (
    <div className="mt-3">
      <form onSubmit={add} className="flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New category name"
          className="flex-1 rounded-md border border-ink/20 bg-white px-3 py-2 text-sm focus:outline-none focus:border-ink" />
        <button disabled={busy} className="rounded-md bg-ink text-cream px-4 py-2 text-sm hover:bg-ink/90 disabled:opacity-50">Add</button>
      </form>
      <ul className="mt-3 flex flex-wrap gap-2">
        {cats.map((c) => (
          <li key={c.id} className="flex items-center gap-2 rounded-md border border-ink/15 bg-white px-3 py-1.5 text-sm">
            <span>{c.name}</span>
            <button onClick={() => remove(c)} className="text-ink/40 hover:text-red-600" aria-label={`Delete ${c.name}`}>×</button>
          </li>
        ))}
        {cats.length === 0 && <li className="text-sm text-ink/50">No categories yet — add one or click Seed defaults.</li>}
      </ul>
    </div>
  );
}

function Uploader({
  cats, addTask, patch, setRunning, running,
}: {
  cats: Category[];
  addTask: (t: Task) => void;
  patch: Patch;
  setRunning: (b: boolean) => void;
  running: boolean;
}) {
  const [catId, setCatId] = useState("");
  const [titlePrefix, setTitlePrefix] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => { if (!catId && cats[0]) setCatId(cats[0].id); }, [cats, catId]);

  const addFiles = (list: FileList | File[] | null) => {
    if (!list) return;
    const incoming = Array.from(list).filter((f) => f.type.startsWith("image/"));
    setFiles((prev) => {
      const seen = new Set(prev.map((f) => `${f.name}:${f.size}`));
      const merged = [...prev];
      incoming.forEach((f) => {
        const k = `${f.name}:${f.size}`;
        if (!seen.has(k)) { seen.add(k); merged.push(f); }
      });
      return merged;
    });
  };

  const removeAt = (idx: number) =>
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  const clearAll = () => setFiles([]);

  const CONCURRENCY = 3;

  const upload = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (files.length === 0 || !catId) return;
    const cat = cats.find((c) => c.id === catId);
    if (!cat) return;
    setRunning(true);

    // Prepare tasks & queue
    const db = await fbDb();
    const items = files.map((file) => {
      const taskId = `up-${file.name}-${file.size}-${Date.now()}-${Math.random()}`;
      const sizeMB = (file.size / 1024 / 1024).toFixed(1);
      addTask({ id: taskId, label: `${file.name} · ${sizeMB} MB · ${cat.name}`, stage: "queued", pct: 0 });
      return { file, taskId };
    });

    const baseTitle = titlePrefix.trim();
    let cursor = 0;

    const runOne = async () => {
      while (cursor < items.length) {
        const i = cursor++;
        const { file, taskId } = items[i];
        try {
          const res = await uploadToCloudinary(file, (ev) =>
            patch(taskId, { stage: ev.stage, pct: ev.pct })
          );
          patch(taskId, { stage: "saving", pct: 100 });
          const fallback = file.name.replace(/\.[^.]+$/, "");
          const title = baseTitle
            ? (items.length > 1 ? `${baseTitle} ${i + 1}` : baseTitle)
            : fallback;
          await addDoc(collection(db, "images"), {
            categoryId: cat.id,
            categorySlug: cat.slug,
            title,
            url: res.secure_url,
            publicId: res.public_id,
            width: res.width,
            height: res.height,
            bytes: res.bytes,
            createdAt: serverTimestamp(),
          });
          patch(taskId, { stage: "done", pct: 100 });
        } catch (err: any) {
          patch(taskId, { stage: "error", pct: 0, error: err?.message ?? String(err) });
        }
      }
    };

    try {
      await Promise.all(Array.from({ length: Math.min(CONCURRENCY, items.length) }, runOne));
      clearAll();
      setTitlePrefix("");
    } finally { setRunning(false); }
  }, [files, catId, titlePrefix, cats, addTask, patch, setRunning]);

  const totalMB = files.reduce((s, f) => s + f.size, 0) / 1024 / 1024;

  return (
    <div className="mt-3 space-y-3">
      <div className="grid gap-2 md:grid-cols-[1fr_2fr] items-center">
        <select value={catId} onChange={(e) => setCatId(e.target.value)} className="rounded-md border border-ink/20 bg-white px-3 py-2 text-sm">
          {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input
          value={titlePrefix}
          onChange={(e) => setTitlePrefix(e.target.value)}
          placeholder="Title prefix (optional — e.g. 'Sharma Wedding'; auto-numbered)"
          className="rounded-md border border-ink/20 bg-white px-3 py-2 text-sm"
        />
      </div>

      {/* Drop zone */}
      <label
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault(); setDragOver(false);
          addFiles(e.dataTransfer.files);
        }}
        className={`block cursor-pointer rounded-lg border-2 border-dashed px-6 py-8 text-center transition ${dragOver ? "border-ink bg-ink/5" : "border-ink/20 hover:border-ink/40 bg-white"}`}
      >
        <input
          id="upl-file"
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => { addFiles(e.target.files); e.currentTarget.value = ""; }}
        />
        <div className="text-sm text-ink/80">
          <span className="font-medium">Click to choose</span> or drag &amp; drop images here
        </div>
        <div className="text-xs text-ink/50 mt-1">Add as many as you like — pick multiple, or drop batches repeatedly</div>
      </label>

      {files.length > 0 && (
        <div className="rounded-md border border-ink/10 bg-white">
          <div className="flex items-center justify-between px-3 py-2 border-b border-ink/10 text-sm">
            <span className="text-ink/80">{files.length} file{files.length === 1 ? "" : "s"} · {totalMB.toFixed(1)} MB</span>
            <button type="button" onClick={clearAll} disabled={running} className="text-xs text-ink/60 hover:text-ink">Clear</button>
          </div>
          <ul className="max-h-48 overflow-y-auto divide-y divide-ink/5">
            {files.map((f, i) => (
              <li key={`${f.name}-${f.size}-${i}`} className="flex items-center justify-between px-3 py-1.5 text-xs">
                <span className="truncate text-ink/80">{f.name}</span>
                <div className="flex items-center gap-2 shrink-0 ml-2">
                  <span className="text-ink/50">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                  <button type="button" onClick={() => removeAt(i)} disabled={running} className="text-ink/40 hover:text-red-600">×</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex justify-end">
        <button
          onClick={upload}
          disabled={running || files.length === 0 || !catId}
          className="rounded-md bg-ink text-cream px-4 py-2 text-sm hover:bg-ink/90 disabled:opacity-50"
        >
          {running ? "Uploading…" : `Upload ${files.length || ""} ${files.length === 1 ? "image" : "images"}`.trim()}
        </button>
      </div>
    </div>
  );
}

// -------- progress panel --------
const STAGE_LABEL: Record<TaskStage, string> = {
  queued: "Queued",
  resizing: "Resizing",
  uploading: "Uploading to Cloudinary",
  saving: "Saving to Firestore",
  done: "Done",
  error: "Error",
};

function ProgressPanel({ tasks, onClear, running }: { tasks: Task[]; onClear: () => void; running: boolean }) {
  if (tasks.length === 0) return null;
  const done = tasks.filter((t) => t.stage === "done").length;
  const errored = tasks.filter((t) => t.stage === "error").length;
  const total = tasks.length;
  const overallPct = Math.round(
    tasks.reduce((sum, t) => sum + (t.stage === "done" ? 100 : t.stage === "error" ? 0 : t.pct), 0) / total
  );

  return (
    <section className="mt-8 border border-ink/15 bg-cream/60 p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg uppercase tracking-widest-2 text-ink">
            {running ? "Working…" : "Progress"} <span className="text-ink/50">({done}/{total} done{errored ? `, ${errored} failed` : ""})</span>
          </h3>
        </div>
        {!running && (
          <button onClick={onClear} className="text-[10px] tracking-widest-2 uppercase text-ink/60 hover:text-ink">Clear</button>
        )}
      </div>

      {/* Overall bar */}
      <div className="mt-3 h-1.5 w-full bg-ink/10 overflow-hidden">
        <div className="h-full bg-ink transition-all duration-300" style={{ width: `${overallPct}%` }} />
      </div>

      <ul className="mt-5 space-y-3">
        {tasks.map((t) => {
          const barColor =
            t.stage === "error" ? "bg-red-600"
              : t.stage === "done" ? "bg-emerald-600"
              : t.stage === "saving" ? "bg-amber-500"
              : "bg-ink";
          return (
            <li key={t.id}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-xs text-ink/80 truncate">{t.label}</span>
                <span className="text-[10px] tracking-widest-2 uppercase text-ink/50 shrink-0">
                  {STAGE_LABEL[t.stage]}{t.stage !== "done" && t.stage !== "error" ? ` · ${t.pct}%` : ""}
                </span>
              </div>
              <div className="mt-1 h-1 w-full bg-ink/10 overflow-hidden">
                <div className={`h-full ${barColor} transition-all duration-300`} style={{ width: `${t.stage === "done" ? 100 : t.pct}%` }} />
              </div>
              {t.error && <p className="mt-1 text-[11px] text-red-700">{t.error}</p>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}



function ImageGrid({ images, cats }: { images: ImageDoc[]; cats: Category[] }) {
  const [filter, setFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<ImageDoc | null>(null);
  const [busy, setBusy] = useState(false);

  const catName = (id: string) => cats.find((c) => c.id === id)?.name ?? "—";
  const shown = filter === "all" ? images : images.filter((i) => i.categoryId === filter);

  // Drop selections that no longer exist (e.g. after delete)
  useEffect(() => {
    setSelected((prev) => {
      const alive = new Set(images.map((i) => i.id));
      const next = new Set<string>();
      prev.forEach((id) => alive.has(id) && next.add(id));
      return next.size === prev.size ? prev : next;
    });
  }, [images]);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const selectAllShown = () => setSelected(new Set(shown.map((i) => i.id)));
  const clearSelection = () => setSelected(new Set());

  const bulkDelete = async () => {
    if (selected.size === 0) return;
    if (!confirm(`Delete ${selected.size} image${selected.size === 1 ? "" : "s"}? (Cloudinary asset stays; removed from the site.)`)) return;
    setBusy(true);
    try {
      const db = await fbDb();
      const batch = writeBatch(db);
      selected.forEach((id) => batch.delete(doc(db, "images", id)));
      await batch.commit();
      clearSelection();
    } finally { setBusy(false); }
  };

  const bulkMove = async (targetCatId: string) => {
    const cat = cats.find((c) => c.id === targetCatId);
    if (!cat || selected.size === 0) return;
    setBusy(true);
    try {
      const db = await fbDb();
      const batch = writeBatch(db);
      selected.forEach((id) =>
        batch.update(doc(db, "images", id), { categoryId: cat.id, categorySlug: cat.slug })
      );
      await batch.commit();
      clearSelection();
    } finally { setBusy(false); }
  };

  const startEdit = (im: ImageDoc) => setEditing(im);

  return (
    <div className="mt-3">
      {/* Category filter chips */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        <button onClick={() => setFilter("all")} className={`text-sm px-3 py-1 rounded-md border ${filter === "all" ? "bg-ink text-cream border-ink" : "border-ink/15 hover:bg-ink/5"}`}>All</button>
        {cats.map((c) => (
          <button key={c.id} onClick={() => setFilter(c.id)} className={`text-sm px-3 py-1 rounded-md border ${filter === c.id ? "bg-ink text-cream border-ink" : "border-ink/15 hover:bg-ink/5"}`}>{c.name}</button>
        ))}
      </div>

      {/* Selection toolbar */}
      <div className="sticky top-0 z-10 -mx-2 mb-3 flex flex-wrap items-center gap-2 rounded-md bg-white/95 backdrop-blur border border-ink/10 px-3 py-2 text-sm">
        <span className="text-ink/70">
          {selected.size > 0 ? `${selected.size} selected` : `${shown.length} shown`}
        </span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {selected.size === 0 ? (
            <button onClick={selectAllShown} className="rounded-md border border-ink/20 px-2.5 py-1 hover:bg-ink/5">Select all</button>
          ) : (
            <>
              <select
                onChange={(e) => { if (e.target.value) { bulkMove(e.target.value); e.target.value = ""; } }}
                disabled={busy}
                defaultValue=""
                className="rounded-md border border-ink/20 bg-white px-2 py-1"
              >
                <option value="" disabled>Move to…</option>
                {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <button onClick={bulkDelete} disabled={busy} className="rounded-md border border-red-500/50 text-red-600 px-2.5 py-1 hover:bg-red-50 disabled:opacity-50">
                Delete
              </button>
              <button onClick={clearSelection} disabled={busy} className="rounded-md border border-ink/20 px-2.5 py-1 hover:bg-ink/5">
                Clear
              </button>
            </>
          )}
        </div>
      </div>

      {/* Grid */}
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {shown.map((im) => {
          const isSel = selected.has(im.id);
          return (
            <figure
              key={im.id}
              onClick={() => toggle(im.id)}
              className={`group relative cursor-pointer rounded-md overflow-hidden border transition ${isSel ? "border-ink ring-2 ring-ink" : "border-ink/10 hover:border-ink/30"}`}
            >
              <div className="aspect-[3/4] overflow-hidden bg-ink/5">
                <img src={im.url} alt={im.title} className="h-full w-full object-cover" loading="lazy" />
              </div>

              {/* Checkbox */}
              <span
                className={`absolute top-2 left-2 h-5 w-5 rounded flex items-center justify-center text-[11px] font-bold transition ${isSel ? "bg-ink text-cream" : "bg-white/90 text-transparent border border-ink/30 group-hover:text-ink/30"}`}
                aria-hidden
              >✓</span>

              {/* Edit button */}
              <button
                onClick={(e) => { e.stopPropagation(); startEdit(im); }}
                className="absolute top-2 right-2 rounded bg-white/95 border border-ink/15 text-ink text-xs px-2 py-1 opacity-0 group-hover:opacity-100 transition"
              >
                Edit
              </button>

              <figcaption className="p-2 bg-white">
                <div className="text-sm text-ink/90 truncate">{im.title}</div>
                <div className="text-xs text-ink/50">{catName(im.categoryId)}</div>
              </figcaption>
            </figure>
          );
        })}
        {shown.length === 0 && <p className="text-sm text-ink/50">No images.</p>}
      </div>

      {editing && (
        <EditImageDialog
          image={editing}
          cats={cats}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

function EditImageDialog({
  image, cats, onClose,
}: { image: ImageDoc; cats: Category[]; onClose: () => void }) {
  const [title, setTitle] = useState(image.title);
  const [catId, setCatId] = useState(image.categoryId);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    if (!t) { setErr("Title can't be empty"); return; }
    const cat = cats.find((c) => c.id === catId);
    if (!cat) { setErr("Pick a category"); return; }
    setBusy(true); setErr(null);
    try {
      const db = await fbDb();
      await updateDoc(doc(db, "images", image.id), {
        title: t,
        categoryId: cat.id,
        categorySlug: cat.slug,
      });
      onClose();
    } catch (e: any) {
      setErr(e?.message ?? "Failed to save");
    } finally { setBusy(false); }
  };

  const remove = async () => {
    if (!confirm(`Delete "${image.title}"?`)) return;
    setBusy(true);
    try {
      const db = await fbDb();
      await deleteDoc(doc(db, "images", image.id));
      onClose();
    } finally { setBusy(false); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-lg rounded-lg bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex gap-4 p-4 border-b border-ink/10">
          <img src={image.url} alt={image.title} className="h-24 w-24 object-cover rounded" />
          <div className="min-w-0">
            <div className="text-base font-semibold text-ink">Edit image</div>
            <div className="text-xs text-ink/50 truncate">{image.publicId}</div>
          </div>
        </div>
        <form onSubmit={save} className="p-4 space-y-3">
          <label className="block">
            <span className="text-xs text-ink/60">Title / file name</span>
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-md border border-ink/20 bg-white px-3 py-2 text-sm focus:outline-none focus:border-ink"
            />
          </label>
          <label className="block">
            <span className="text-xs text-ink/60">Category</span>
            <select
              value={catId}
              onChange={(e) => setCatId(e.target.value)}
              className="mt-1 w-full rounded-md border border-ink/20 bg-white px-3 py-2 text-sm"
            >
              {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          {err && <p className="text-xs text-red-600">{err}</p>}
          <div className="flex items-center justify-between pt-2">
            <button type="button" onClick={remove} disabled={busy} className="text-sm text-red-600 hover:underline disabled:opacity-50">
              Delete
            </button>
            <div className="flex gap-2">
              <button type="button" onClick={onClose} disabled={busy} className="rounded-md border border-ink/20 px-3 py-1.5 text-sm hover:bg-ink/5">
                Cancel
              </button>
              <button type="submit" disabled={busy} className="rounded-md bg-ink text-cream px-3 py-1.5 text-sm hover:bg-ink/90 disabled:opacity-50">
                {busy ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
