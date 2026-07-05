import { useEffect, useMemo, useState, useCallback } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { Link, useNavigate } from "@tanstack/react-router";
import { fbDb } from "@/lib/firebase";

type Category = { id: string; name: string; slug: string; order: number };
type ImageDoc = { id: string; categoryId: string; categorySlug: string; title: string; url: string };

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function PortfolioView({ slug }: { slug?: string }) {
  const [cats, setCats] = useState<Category[]>([]);
  const [images, setImages] = useState<ImageDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    let u1 = () => {}, u2 = () => {};
    let arrived = 0;
    (async () => {
      const db = await fbDb();
      u1 = onSnapshot(query(collection(db, "categories"), orderBy("order")), (s) => {
        setCats(s.docs.map((d) => ({ id: d.id, ...(d.data() as any) })));
        if (++arrived >= 2) setLoading(false);
      });
      u2 = onSnapshot(query(collection(db, "images"), orderBy("createdAt", "desc")), (s) => {
        setImages(s.docs.map((d) => ({ id: d.id, ...(d.data() as any) })));
        if (++arrived >= 2) setLoading(false);
      });
    })().catch(() => setLoading(false));
    return () => { u1(); u2(); };
  }, []);

  const activeCat = useMemo(
    () => (slug ? cats.find((c) => c.slug === slug) : undefined),
    [cats, slug]
  );

  // Shuffle whenever the underlying set changes (image count or filter).
  const shown = useMemo(() => {
    if (!slug) return shuffle(images);
    const s = slug.toLowerCase();
    const cat = cats.find((c) => (c.slug || "").toLowerCase() === s);
    const filtered = images.filter((i) => {
      if (cat && i.categoryId === cat.id) return true;
      if ((i.categorySlug || "").toLowerCase() === s) return true;
      return false;
    });
    return shuffle(filtered);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [images, cats, slug]);

  const close = useCallback(() => setLightbox(null), []);
  const prev = useCallback(
    () => setLightbox((i) => (i === null ? i : (i - 1 + shown.length) % shown.length)),
    [shown.length]
  );
  const next = useCallback(
    () => setLightbox((i) => (i === null ? i : (i + 1) % shown.length)),
    [shown.length]
  );

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightbox, close, prev, next]);

  return (
    <div>
      <section className="mx-auto max-w-7xl px-6 pt-16 pb-10 text-center">
        <p className="text-xs tracking-widest-2 uppercase text-ink/60">The Portfolio</p>
        <h1 className="mt-4 font-display text-4xl md:text-6xl uppercase tracking-wide">
          {activeCat ? activeCat.name : "Selected Work"}
        </h1>
        <p className="mt-3 font-script text-3xl text-ink/70">stories in stillness</p>
      </section>

      <div className="sticky top-[72px] md:top-[80px] z-30 bg-cream/95 backdrop-blur supports-[backdrop-filter]:bg-cream/80 border-y border-ink/10">
        <div className="mx-auto max-w-7xl px-6 flex flex-nowrap md:flex-wrap items-center md:justify-center gap-x-6 md:gap-x-8 gap-y-3 py-4 overflow-x-auto whitespace-nowrap scrollbar-none">
          <Link
            to="/portfolio"
            className={`text-xs tracking-widest-2 uppercase transition shrink-0 ${!slug ? "text-ink font-medium" : "text-ink/50 hover:text-ink"}`}
          >All</Link>
          {cats.map((c) => (
            <Link
              key={c.id}
              to="/portfolio/$slug"
              params={{ slug: c.slug }}
              className={`text-xs tracking-widest-2 uppercase transition shrink-0 ${slug === c.slug ? "text-ink font-medium" : "text-ink/50 hover:text-ink"}`}
            >{c.name}</Link>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-6 py-16">
        {loading ? (
          <p className="text-center text-xs tracking-widest-2 uppercase text-ink/50">Loading…</p>
        ) : shown.length === 0 ? (
          <p className="text-center text-xs tracking-widest-2 uppercase text-ink/50">
            No images yet. Add some from <a href="/admin" className="underline">/admin</a>.
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {shown.map((it, i) => {
              const catName = cats.find((c) => c.id === it.categoryId)?.name ?? it.categorySlug;
              return (
                <figure key={it.id} className="group">
                  <button
                    type="button"
                    onClick={() => setLightbox(i)}
                    className={`block w-full overflow-hidden ${i % 5 === 0 ? "aspect-[4/5]" : "aspect-[3/4]"} cursor-zoom-in`}
                    aria-label={`Open ${it.title} fullscreen`}
                  >
                    <img
                      src={it.url}
                      alt={it.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                    />
                  </button>
                  <figcaption className="mt-3 flex items-baseline justify-between">
                    <span className="font-display italic text-ink/80">{it.title}</span>
                    <button
                      onClick={() =>
                        navigate({ to: "/portfolio/$slug", params: { slug: it.categorySlug } })
                      }
                      className="text-[10px] tracking-widest-2 uppercase text-ink/50 hover:text-ink"
                    >{catName}</button>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        )}
      </section>

      {lightbox !== null && shown[lightbox] && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
          onClick={close}
        >
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); close(); }}
            className="absolute top-4 right-4 text-white/80 hover:text-white text-3xl leading-none w-10 h-10"
            aria-label="Close"
          >×</button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); prev(); }}
            className="absolute left-4 md:left-8 text-white/70 hover:text-white text-4xl w-12 h-12"
            aria-label="Previous"
          >‹</button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); next(); }}
            className="absolute right-4 md:right-8 text-white/70 hover:text-white text-4xl w-12 h-12"
            aria-label="Next"
          >›</button>
          <figure className="max-w-[95vw] max-h-[92vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <img
              src={shown[lightbox].url}
              alt={shown[lightbox].title}
              className="max-w-[95vw] max-h-[85vh] object-contain"
            />
            <figcaption className="mt-3 text-center text-white/80 text-xs tracking-widest-2 uppercase">
              {shown[lightbox].title}
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}
