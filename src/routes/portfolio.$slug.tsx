import { createFileRoute } from "@tanstack/react-router";
import { PortfolioView } from "@/components/PortfolioView";
import hero from "@/assets/hero.jpg";

export const Route = createFileRoute("/portfolio/$slug")({
  head: ({ params }) => {
    const name = params?.slug
      ? params.slug.charAt(0).toUpperCase() + params.slug.slice(1)
      : "Portfolio";
    return {
      meta: [
        { title: `${name} — Akhil Vennala Photography` },
        { name: "description", content: `${name} photography by Akhil Vennala.` },
        { property: "og:title", content: `${name} — Akhil Vennala Photography` },
        { property: "og:description", content: `${name} photography by Akhil Vennala.` },
        { property: "og:image", content: hero },
      ],
    };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { slug } = Route.useParams();
  return <PortfolioView slug={slug} />;
}
