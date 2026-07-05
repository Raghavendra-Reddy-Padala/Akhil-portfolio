import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, Phone, MapPin, Instagram, Youtube } from "lucide-react";
import hero2 from "@/assets/hero2.jpg";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Akhil Vennala Photography" },
      { name: "description", content: "Book Akhil for weddings, brand campaigns and editorial work across India." },
      { property: "og:image", content: hero2 },
    ],
  }),
  component: Contact,
});

function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <div>
      <section className="mx-auto max-w-7xl px-6 pt-16 pb-8 text-center">
        <p className="text-xs tracking-widest-2 uppercase text-ink/60">Contact</p>
        <h1 className="mt-4 font-display text-4xl md:text-6xl uppercase tracking-wide">Let's create together</h1>
        <p className="mt-2 font-script text-4xl text-ink/70">i'd love to hear from you</p>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16 grid md:grid-cols-2 gap-14 items-start">
        <div className="space-y-8">
          <p className="font-display italic text-lg text-ink/75 leading-relaxed max-w-md">
            Available for weddings, brand campaigns and editorial work across India — and happy to travel
            for the right story.
          </p>
          <div className="space-y-4 text-ink/80">
            <a href="mailto:akhilvennala9@gmail.com" className="flex items-center gap-3 hover:text-ink"><Mail size={16} /> akhilvennala9@gmail.com</a>
            <a href="tel:+916309454792" className="flex items-center gap-3 hover:text-ink"><Phone size={16} /> +91 63094 54792</a>
            <p className="flex items-center gap-3"><MapPin size={16} /> Hyderabad, India</p>
          </div>
          <div className="flex items-center gap-5 text-ink/70 pt-4 border-t border-ink/10">
            <a href="https://instagram.com/akhil.vennala" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-xs tracking-widest-2 uppercase hover:text-ink"><Instagram size={16} /> @akhil.vennala</a>
            <a href="https://youtube.com/@akhilvennala" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-xs tracking-widest-2 uppercase hover:text-ink"><Youtube size={18} /> Akhil Vennala</a>
          </div>
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); setSent(true); }}
          className="bg-beige/60 p-8 md:p-10 space-y-5"
        >
          <div>
            <label className="text-[10px] tracking-widest-2 uppercase text-ink/60">Name</label>
            <input required className="mt-2 w-full bg-transparent border-b border-ink/30 py-2 focus:outline-none focus:border-ink" />
          </div>
          <div>
            <label className="text-[10px] tracking-widest-2 uppercase text-ink/60">Email</label>
            <input type="email" required className="mt-2 w-full bg-transparent border-b border-ink/30 py-2 focus:outline-none focus:border-ink" />
          </div>
          <div>
            <label className="text-[10px] tracking-widest-2 uppercase text-ink/60">Project Type</label>
            <select className="mt-2 w-full bg-transparent border-b border-ink/30 py-2 focus:outline-none focus:border-ink">
              <option>Wedding</option><option>Fashion / Editorial</option><option>Corporate Event</option>
              <option>Product / Brand Campaign</option><option>Food</option><option>Other</option>
            </select>
          </div>
          <div>
            <label className="text-[10px] tracking-widest-2 uppercase text-ink/60">Tell me about it</label>
            <textarea rows={5} required className="mt-2 w-full bg-transparent border-b border-ink/30 py-2 focus:outline-none focus:border-ink resize-none" />
          </div>
          <button type="submit" className="w-full border border-ink px-8 py-3 text-xs tracking-widest-2 uppercase hover:bg-ink hover:text-cream transition">
            {sent ? "Thank you — I'll be in touch" : "Send Inquiry"}
          </button>
        </form>
      </section>
    </div>
  );
}
