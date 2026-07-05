import { createFileRoute, Link } from "@tanstack/react-router";
import akhil from "@/assets/akhil.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Akhil Vennala Photography" },
      { name: "description", content: "Hyderabad-based photographer with 3+ years of experience across weddings, fashion, corporate and brand photography." },
      { property: "og:image", content: akhil },
    ],
  }),
  component: About,
});

function About() {
  return (
    <div>
      <section className="mx-auto max-w-7xl px-6 pt-16 md:pt-24 pb-20 grid md:grid-cols-2 gap-16 items-start">
        <div className="relative">
          <div className="aspect-[4/5] overflow-hidden">
            <img src={akhil} alt="Portrait of Akhil Vennala" className="h-full w-full object-cover" />
          </div>
          <p className="mt-6 font-script text-3xl text-ink/70 text-center">hi, i'm akhil</p>
        </div>
        <div className="md:pt-8">
          <p className="text-xs tracking-widest-2 uppercase text-ink/60">About Me</p>
          <h1 className="mt-4 font-display text-4xl md:text-6xl uppercase tracking-wide leading-tight">
            A storyteller<br />through the lens
          </h1>
          <div className="mt-8 space-y-5 text-ink/75 leading-relaxed">
            <p>
              I'm Akhil Vennala — a Hyderabad-based photographer with 3+ years of professional experience
              capturing authentic moments across weddings, fashion, corporate events, food and product campaigns.
            </p>
            <p>
              My work blends technical precision with emotional depth. I believe the best photographs aren't
              staged — they're felt. Built on trust, patience and a real artistic point of view.
            </p>
            <p>
              As Lead Photographer & Videographer at Vasu Aura Studios, I've led 30+ wedding assignments and
              15+ corporate events, building premium brand imagery and growing engagement by 40%.
            </p>
          </div>
          <Link to="/contact" className="mt-10 inline-block border border-ink px-8 py-3 text-xs tracking-widest-2 uppercase hover:bg-ink hover:text-cream transition">
            Work With Me
          </Link>
        </div>
      </section>

      {/* SKILLS / GEAR */}
      <section className="bg-beige/70">
        <div className="mx-auto max-w-7xl px-6 py-24 grid md:grid-cols-3 gap-14">
          <div>
            <p className="font-script text-3xl text-ink/70">specializations</p>
            <ul className="mt-6 space-y-2 text-sm text-ink/80">
              {["Wedding Photography","Corporate Events","Fashion Editorials","Product Photography","Food Photography","Candid Photography","Event Coverage"].map(x => <li key={x}>— {x}</li>)}
            </ul>
          </div>
          <div>
            <p className="font-script text-3xl text-ink/70">the kit</p>
            <ul className="mt-6 space-y-2 text-sm text-ink/80">
              <li>— Sony A7R V, A7C II, A7 IV, A6700</li>
              <li>— Sony FX3, FX30 cinema bodies</li>
              <li>— 50mm f/1.2, 85mm f/1.4, 24-70mm GM II</li>
              <li>— 70-200mm f/2.8, 100-400mm, 16-35mm f/2.8</li>
              <li>— DJI RS4 Pro, Mini 4 Pro, Osmo Pocket 3</li>
              <li>— Godox AD600Pro, softboxes, reflectors</li>
            </ul>
          </div>
          <div>
            <p className="font-script text-3xl text-ink/70">post-production</p>
            <ul className="mt-6 space-y-2 text-sm text-ink/80">
              <li>— Adobe Lightroom & Photoshop</li>
              <li>— DaVinci Resolve Studio</li>
              <li>— Color grading & RAW processing</li>
              <li>— High-end retouching</li>
              <li>— Cinematic video editing</li>
              <li>— Reels, Shorts & social-first cuts</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Personal */}
      <section className="mx-auto max-w-4xl px-6 py-24 text-center">
        <p className="font-script text-4xl text-ink/70">off the clock</p>
        <p className="mt-6 font-display italic text-xl md:text-2xl text-ink/80 leading-relaxed">
          "When I'm not shooting, you'll find me cooking, traveling for new light, or hunting a song
          worth scoring the next film to. Everything I photograph is a love letter to those small,
          in-between moments."
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-2 text-xs tracking-widest-2 uppercase text-ink/60">
          <span>English</span><span>·</span><span>Telugu</span><span>·</span><span>Hindi</span>
        </div>
      </section>
    </div>
  );
}
