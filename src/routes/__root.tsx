import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Menu, X, Instagram, Youtube } from "lucide-react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-7xl text-ink">404</h1>
        <p className="mt-4 font-script text-3xl text-ink/70">page not found</p>
        <Link to="/" className="mt-8 inline-block border border-ink px-6 py-3 text-xs tracking-widest-2 uppercase hover:bg-ink hover:text-cream transition">Go home</Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => { reportLovableError(error, { boundary: "tanstack_root_error_component" }); }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-3xl text-ink">Something went wrong</h1>
        <div className="mt-6 flex justify-center gap-2">
          <button onClick={() => { router.invalidate(); reset(); }} className="border border-ink px-6 py-3 text-xs tracking-widest-2 uppercase hover:bg-ink hover:text-cream transition">Try again</button>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Akhil Vennala — Photography | Hyderabad Wedding & Editorial Photographer" },
      { name: "description", content: "Hyderabad-based photographer capturing weddings, fashion, corporate & product stories. 3+ years of premium storytelling through the lens." },
      { property: "og:title", content: "Akhil Vennala — Photography" },
      { property: "og:description", content: "Weddings, fashion, editorial & brand storytelling from Hyderabad." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500&family=Allura&family=Jost:wght@300;400;500&display=swap" },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const linkCls = "text-xs tracking-widest-2 uppercase text-ink/80 hover:text-ink transition";
  const links = [
    { to: "/", label: "Home" },
    { to: "/about", label: "About Me" },
    { to: "/portfolio", label: "Portfolio" },
    { to: "/experience", label: "Experience" },
    { to: "/contact", label: "Contact" },
  ] as const;
  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 md:py-7">
        <Link to="/" className="font-display text-xl tracking-widest-2 uppercase text-ink">
          Akhil Vennala
        </Link>
        <nav className="hidden md:flex items-center gap-10">
          {links.map(l => (
            <Link key={l.to} to={l.to} className={linkCls} activeProps={{ className: linkCls + " text-ink font-medium" }}>{l.label}</Link>
          ))}
        </nav>
        <div className="hidden md:flex items-center gap-4 text-ink/70">
          <a href="https://instagram.com/akhil.vennala" target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={16} /></a>
          <a href="https://youtube.com/@akhilvennala" target="_blank" rel="noreferrer" aria-label="YouTube"><Youtube size={18} /></a>
        </div>
        <button className="md:hidden text-ink" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t border-ink/10 bg-cream">
          <nav className="flex flex-col gap-5 px-6 py-6">
            {links.map(l => (
              <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className={linkCls}>{l.label}</Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-24 border-t border-ink/10 bg-cream">
      <div className="mx-auto max-w-7xl px-6 py-16 grid gap-10 md:grid-cols-3">
        <div>
          <p className="font-display text-xl tracking-widest-2 uppercase text-ink">Akhil Vennala</p>
          <p className="mt-4 font-script text-2xl text-ink/70">capturing moments</p>
        </div>
        <div className="text-sm text-ink/70 leading-relaxed">
          <p>Hyderabad, India</p>
          <p className="mt-1"><a href="mailto:akhilvennala9@gmail.com" className="hover:text-ink">akhilvennala9@gmail.com</a></p>
          <p className="mt-1">+91 63094 54792</p>
        </div>
        <div className="flex md:justify-end items-start gap-6 text-ink/70">
          <a href="https://instagram.com/akhil.vennala" target="_blank" rel="noreferrer" className="hover:text-ink" aria-label="Instagram"><Instagram size={18} /></a>
          <a href="https://youtube.com/@akhilvennala" target="_blank" rel="noreferrer" className="hover:text-ink" aria-label="YouTube"><Youtube size={20} /></a>
        </div>
      </div>
      <div className="border-t border-ink/10">
        <p className="mx-auto max-w-7xl px-6 py-6 text-xs tracking-widest-2 uppercase text-ink/50">© {new Date().getFullYear()} Akhil Vennala Photography</p>
      </div>
    </footer>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen flex flex-col bg-cream">
        <Header />
        <main className="flex-1"><Outlet /></main>
        <Footer />
      </div>
    </QueryClientProvider>
  );
}
