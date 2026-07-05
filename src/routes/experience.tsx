import { createFileRoute, Link } from "@tanstack/react-router";
import experienceImg from "@/assets/experience.jpg";

export const Route = createFileRoute("/experience")({
  head: () => ({
    meta: [
      { title: "Experience — Akhil Vennala Photography" },
      { name: "description", content: "30+ weddings, 15+ corporate events, and premium brand campaigns across India." },
      { property: "og:image", content: experienceImg },
    ],
  }),
  component: Experience,
});

const timeline = [
  {
    year: "2022 — Present",
    role: "Lead Photographer & Videographer",
    org: "Vasu Aura Studios",
    body: "Led 30+ wedding assignments and 15+ corporate events. Built premium brand imagery and grew social engagement by 40%.",
  },
  {
    year: "2020 — 2022",
    role: "Freelance Photographer & Videographer",
    org: "Independent",
    body: "Weddings, fashion, corporate and product photography for a growing portfolio of Hyderabad-based brands and families.",
  },
  {
    year: "2020 — 2024",
    role: "B.Tech, Computer Science",
    org: "Vasavi College of Engineering",
    body: "Graduated with CGPA 7.36 while building a full-time creative practice on the side.",
  },
];

const projects = [
  { name: "Aunty Pickles", detail: "Product & lifestyle shoots for the artisan pickle brand — e-commerce, packaging, social." },
  { name: "Stallion Xtreme Fitness", detail: "Gym rebrand — high-energy fitness and motivational campaign content." },
  { name: "Royal Fables Hyderabad", detail: "Heritage fashion event — runway, backstage and candid coverage." },
  { name: "Kalanjali Hyderabad", detail: "Traditional silk saree collection — editorial and product imagery." },
];

const stats = [
  { n: "3+", l: "Years experience" },
  { n: "30+", l: "Weddings shot" },
  { n: "15+", l: "Corporate events" },
  { n: "40%", l: "Engagement growth" },
];

function Experience() {
  return (
    <div>
      <section className="relative h-[55vh] min-h-[380px] overflow-hidden">
        <img src={experienceImg} alt="On assignment" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative z-10 flex h-full items-center justify-center text-center text-cream px-6">
          <div>
            <p className="text-xs tracking-widest-2 uppercase">The Experience</p>
            <h1 className="mt-3 font-display text-4xl md:text-6xl uppercase tracking-wide">Behind the Lens</h1>
            <p className="mt-2 font-script text-4xl md:text-5xl">three years, one obsession</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
        {stats.map(s => (
          <div key={s.l}>
            <p className="font-display text-5xl text-ink">{s.n}</p>
            <p className="mt-2 text-xs tracking-widest-2 uppercase text-ink/60">{s.l}</p>
          </div>
        ))}
      </section>

      <section className="bg-sage/50">
        <div className="mx-auto max-w-4xl px-6 py-24">
          <p className="font-script text-4xl text-ink/70 text-center">the journey</p>
          <div className="mt-14 space-y-14">
            {timeline.map(t => (
              <div key={t.role} className="grid md:grid-cols-[180px_1fr] gap-6 md:gap-12 border-b border-ink/10 pb-14 last:border-0">
                <p className="text-xs tracking-widest-2 uppercase text-ink/60 pt-2">{t.year}</p>
                <div>
                  <h3 className="font-display text-2xl md:text-3xl">{t.role}</h3>
                  <p className="mt-1 font-display italic text-ink/70">{t.org}</p>
                  <p className="mt-4 text-ink/75 leading-relaxed">{t.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-24">
        <p className="text-xs tracking-widest-2 uppercase text-ink/60 text-center">Notable Projects</p>
        <h2 className="mt-3 text-center font-display text-3xl md:text-5xl uppercase tracking-wide">Selected clients</h2>
        <div className="mt-14 grid gap-8 md:grid-cols-2">
          {projects.map(p => (
            <div key={p.name} className="border border-ink/10 p-8 bg-beige/50">
              <h3 className="font-display text-2xl">{p.name}</h3>
              <p className="mt-3 text-ink/75 leading-relaxed">{p.detail}</p>
            </div>
          ))}
        </div>
        <div className="mt-14 text-center">
          <Link to="/contact" className="inline-block border border-ink px-8 py-3 text-xs tracking-widest-2 uppercase hover:bg-ink hover:text-cream transition">Start a Project</Link>
        </div>
      </section>
    </div>
  );
}
