import { createFileRoute } from "@tanstack/react-router";
import { PortfolioView } from "@/components/PortfolioView";
import hero from "@/assets/hero.jpg";

export const Route = createFileRoute("/portfolio/")({
  head: () => ({
    meta: [
      { title: "Portfolio — Akhil Vennala Photography" },
      { name: "description", content: "Selected work across weddings, fashion, corporate, product, food, candid & events." },
      { property: "og:image", content: hero },
    ],
  }),
  component: () => <PortfolioView />,
});
