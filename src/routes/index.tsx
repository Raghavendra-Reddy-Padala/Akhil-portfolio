import { createFileRoute, Link } from "@tanstack/react-router";
import hero from "@/assets/hero.jpg";
import hero2 from "@/assets/hero2.jpg";
import story1 from "@/assets/story1.jpg";
import story2 from "@/assets/story2.jpg";
import portfolioImg from "@/assets/portfolio.jpg";
import experienceImg from "@/assets/experience.jpg";
import journalImg from "@/assets/journal.jpg";
import wedding2 from "@/assets/wedding2.jpg";
import candid1 from "@/assets/candid1.jpg";
import corporate1 from "@/assets/corporate1.jpg";
import product1 from "@/assets/product1.jpg";
import food1 from "@/assets/food1.jpg";
import fashion1 from "@/assets/fashion1.jpg";
import event1 from "@/assets/event1.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Akhil Vennala — Hyderabad Photographer | Weddings, Fashion & Editorial" },
      { name: "description", content: "Photographs that feel like memories. Weddings, fashion, corporate and brand storytelling from Hyderabad." },
      { property: "og:image", content: hero },
    ],
  }),
  component: Home,
});

function TapeCard({ image, label, alt }: { image: string; label: string; alt: string }) {
  return (
    <div className="relative">
      <div className="absolute left-1/2 -translate-x-1/2 -top-4 z-10 rotate-[-2deg] bg-tape/90 px-5 py-6 shadow-sm">
        <span className="font-display text-[10px] tracking-widest-2 uppercase text-ink/80 [writing-mode:vertical-rl] rotate-180 block">{label}</span>
      </div>
      <div className="overflow-hidden aspect-[3/4]">
        <img src={image} alt={alt} loading="lazy" className="h-full w-full object-cover" />
      </div>
    </div>
  );
}

function Home() {
  return (
    <div>
      {/* HERO */}
      <section className="relative">
        <div className="relative h-[85vh] min-h-[600px] w-full overflow-hidden">
          <img src={hero} alt="Wedding couple at golden hour" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-black/15" />
          <div className="relative z-10 flex h-full items-center justify-center text-center text-cream px-6">
            <div>
              <h1 className="font-display text-4xl md:text-6xl tracking-widest-2 uppercase">Capturing Moments</h1>
              <p className="font-script text-4xl md:text-6xl mt-2">to last a lifetime</p>
            </div>
          </div>
        </div>
      </section>

      {/* LOVE STORY / INTRO — sage panel with arch + overlay images */}
      <section className="bg-sage/60">
        <div className="mx-auto max-w-7xl px-6 py-24 grid md:grid-cols-2 gap-14 items-center">
          <div className="relative h-[520px]">
            {/* Arched image */}
            <div className="absolute left-0 top-0 w-[62%] h-[420px] rounded-t-[999px] overflow-hidden">
              <img src={story1} alt="Candid couple on beach" loading="lazy" className="h-full w-full object-cover" />
              <p className="absolute bottom-4 left-4 font-script text-2xl text-cream">the love story</p>
            </div>
            {/* Overlapping image */}
            <div className="absolute right-0 bottom-0 w-[58%] h-[380px] overflow-hidden shadow-lg">
              <img src={story2} alt="Bride twirling" loading="lazy" className="h-full w-full object-cover" />
            </div>
          </div>
          <div className="md:pl-8">
            <h2 className="font-display text-3xl md:text-5xl uppercase tracking-wide leading-tight text-ink">
              Because these<br />moments are too<br />good to miss
            </h2>
            <p className="mt-8 font-display italic text-lg text-ink/70 leading-relaxed max-w-md">
              Three years behind the lens across Hyderabad and beyond — capturing weddings, brand campaigns and editorial stories that feel honest, warm and unmistakably yours.
            </p>
            <Link to="/about" className="mt-10 inline-block border border-ink px-8 py-3 text-xs tracking-widest-2 uppercase hover:bg-ink hover:text-cream transition">
              Learn More
            </Link>
          </div>
        </div>
      </section>

      {/* THREE TAPE CARDS */}
      <section className="bg-beige/70">
        <div className="mx-auto max-w-7xl px-6 py-28 grid gap-16 md:grid-cols-3">
          <Link to="/portfolio"><TapeCard image={portfolioImg} label="The Portfolio" alt="Portfolio" /></Link>
          <Link to="/experience"><TapeCard image={experienceImg} label="The Experience" alt="Experience" /></Link>
          <Link to="/about"><TapeCard image={journalImg} label="Read My Journal" alt="Journal" /></Link>
        </div>
      </section>

      {/* SIGNATURE SERVICES */}
      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <div className="text-center">
            <p className="text-xs tracking-widest-2 uppercase text-ink/60">What I Do</p>
            <h2 className="mt-3 font-display text-3xl md:text-5xl uppercase tracking-wide text-ink">Signature Services</h2>
            <p className="mt-3 font-script text-3xl text-ink/70">crafted for every chapter</p>
          </div>
          <div className="mt-16 grid gap-10 md:grid-cols-3">
            {[
              { n: "01", t: "Weddings", d: "Full-day coverage from haldi to reception — candid, timeless, storytelling frames." },
              { n: "02", t: "Fashion & Editorial", d: "Lookbooks, campaigns and portfolio shoots for designers, models and boutiques." },
              { n: "03", t: "Brand & Product", d: "Studio and lifestyle imagery that gives your products a shelf presence online." },
              { n: "04", t: "Corporate", d: "Conferences, headshots and event coverage with a polished editorial finish." },
              { n: "05", t: "Food", d: "Menus, cafés and cookbooks — appetite-first light and thoughtful styling." },
              { n: "06", t: "Events", d: "Birthdays, sangeets and private gatherings — the joy in every unposed second." },
            ].map(s => (
              <div key={s.n} className="border-t border-ink/20 pt-6">
                <span className="font-display text-sm tracking-widest-2 text-ink/50">{s.n}</span>
                <h3 className="mt-2 font-display text-2xl uppercase tracking-wide text-ink">{s.t}</h3>
                <p className="mt-3 text-sm text-ink/70 leading-relaxed">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED WORK GRID */}
      <section className="bg-beige/50">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <div className="flex items-end justify-between flex-wrap gap-4">
            <div>
              <p className="text-xs tracking-widest-2 uppercase text-ink/60">Selected Frames</p>
              <h2 className="mt-3 font-display text-3xl md:text-5xl uppercase tracking-wide text-ink">Featured Work</h2>
            </div>
            <Link to="/portfolio" className="text-xs tracking-widest-2 uppercase text-ink border-b border-ink pb-1 hover:opacity-70">View All →</Link>
          </div>
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { img: wedding2, t: "Traditional Vows" },
              { img: fashion1, t: "Kalanjali Silks" },
              { img: candid1, t: "Golden Candids" },
              { img: product1, t: "Aunty Pickles" },
              { img: food1, t: "The Thali" },
              { img: corporate1, t: "Annual Meet" },
              { img: event1, t: "Sangeet Night" },
              { img: portfolioImg, t: "Denim Story" },
            ].map((f, i) => (
              <figure key={i} className="group overflow-hidden">
                <div className={`overflow-hidden ${i % 3 === 0 ? "aspect-[3/4]" : "aspect-square"}`}>
                  <img src={f.img} alt={f.t} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                </div>
                <figcaption className="mt-2 font-display italic text-sm text-ink/70">{f.t}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* STATS STRIP */}
      <section className="bg-ink text-cream">
        <div className="mx-auto max-w-7xl px-6 py-16 grid grid-cols-2 md:grid-cols-4 gap-10 text-center">
          {[
            { n: "3+", l: "Years Behind the Lens" },
            { n: "120+", l: "Weddings Documented" },
            { n: "40+", l: "Brand Campaigns" },
            { n: "15", l: "Cities Travelled" },
          ].map(s => (
            <div key={s.l}>
              <p className="font-display text-4xl md:text-5xl">{s.n}</p>
              <p className="mt-2 text-[10px] tracking-widest-2 uppercase text-cream/70">{s.l}</p>
            </div>
          ))}
        </div>
      </section>



      {/* PROCESS */}
      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <div className="text-center">
            <p className="text-xs tracking-widest-2 uppercase text-ink/60">How We Work</p>
            <h2 className="mt-3 font-display text-3xl md:text-5xl uppercase tracking-wide text-ink">The Process</h2>
            <p className="mt-3 font-script text-3xl text-ink/70">from first hello to final gallery</p>
          </div>
          <div className="mt-16 grid gap-12 md:grid-cols-4">
            {[
              { n: "01", t: "Enquire", d: "Share your date, vision and vibe through a quick note." },
              { n: "02", t: "Plan", d: "We shape a shot list, timeline and mood together." },
              { n: "03", t: "Shoot", d: "Calm, unobtrusive presence on the day — you stay in the moment." },
              { n: "04", t: "Deliver", d: "A curated, hand-edited gallery within 3–6 weeks." },
            ].map(s => (
              <div key={s.n}>
                <p className="font-script text-4xl text-ink/60">{s.n}</p>
                <h3 className="mt-2 font-display text-xl uppercase tracking-wide text-ink">{s.t}</h3>
                <p className="mt-3 text-sm text-ink/70 leading-relaxed">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED IN / MARQUEE */}
      <section className="bg-beige/70 border-y border-ink/10">
        <div className="mx-auto max-w-7xl px-6 py-14">
          <p className="text-center text-xs tracking-widest-2 uppercase text-ink/60">As Seen & Trusted By</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-14 gap-y-6 font-display text-xl md:text-2xl uppercase tracking-widest-2 text-ink/70">
            <span>Kalanjali</span>
            <span className="opacity-40">·</span>
            <span>Aunty Pickles</span>
            <span className="opacity-40">·</span>
            <span>WeddingSutra</span>
            <span className="opacity-40">·</span>
            <span>Hyd Times</span>
            <span className="opacity-40">·</span>
            <span>Brides Today</span>
          </div>
        </div>
      </section>



      {/* FAQ */}
      <section className="bg-sage/40">
        <div className="mx-auto max-w-5xl px-6 py-24">
          <div className="text-center">
            <p className="text-xs tracking-widest-2 uppercase text-ink/60">Good to Know</p>
            <h2 className="mt-3 font-display text-3xl md:text-5xl uppercase tracking-wide text-ink">Frequently Asked</h2>
          </div>
          <div className="mt-14 divide-y divide-ink/15 border-y border-ink/15">
            {[
              { q: "Do you travel outside Hyderabad?", a: "Yes — I cover weddings and campaigns across India, and travel internationally on request. Travel is billed at cost." },
              { q: "When will we receive our gallery?", a: "Sneak-peeks within 48 hours. Full curated gallery in 3–6 weeks depending on scope." },
              { q: "Do you shoot both photo and video?", a: "Primarily photography. For video-first coverage I collaborate with a trusted cinematographer team." },
              { q: "How do we book a date?", a: "A signed contract and 30% retainer lock in your date. The balance is due a week before the shoot." },
            ].map(f => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer items-center justify-between list-none">
                  <span className="font-display text-lg md:text-xl text-ink">{f.q}</span>
                  <span className="font-display text-2xl text-ink/60 group-open:rotate-45 transition">+</span>
                </summary>
                <p className="mt-3 text-sm text-ink/70 leading-relaxed max-w-3xl">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* INSTAGRAM STRIP */}
      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-6 py-20 text-center">
          <p className="text-xs tracking-widest-2 uppercase text-ink/60">On the Feed</p>
          <h2 className="mt-3 font-display text-3xl md:text-4xl uppercase tracking-wide text-ink">
            <a href="https://instagram.com/akhil.vennala" target="_blank" rel="noreferrer" className="hover:opacity-70">@akhil.vennala</a>
          </h2>
          <div className="mt-10 grid grid-cols-3 md:grid-cols-6 gap-2">
            {[wedding2, candid1, fashion1, food1, event1, product1].map((img, i) => (
              <a key={i} href="https://instagram.com/akhil.vennala" target="_blank" rel="noreferrer" className="block aspect-square overflow-hidden">
                <img src={img} alt="Instagram" loading="lazy" className="h-full w-full object-cover hover:scale-105 transition duration-500" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* SECOND HERO */}
      <section className="relative h-[70vh] min-h-[500px] overflow-hidden">
        <img src={hero2} alt="Intimate couple portrait" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-black/25" />
        <div className="relative z-10 flex h-full items-center justify-center text-center text-cream px-6">
          <div>
            <p className="font-script text-4xl md:text-6xl">let's tell your story</p>
            <Link to="/contact" className="mt-8 inline-block border border-cream px-8 py-3 text-xs tracking-widest-2 uppercase text-cream hover:bg-cream hover:text-ink transition">
              Get In Touch
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
