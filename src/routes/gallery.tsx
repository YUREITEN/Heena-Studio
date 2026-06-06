import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { SiteLayout, PageHero } from "@/components/layout/SiteLayout";
import { GalleryGrid, type GalleryItem } from "@/components/GalleryGrid";
import { SAMPLE_ARTWORKS } from "@/data/sample";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery — heena" },
      {
        name: "description",
        content: "Browse paintings, fabric art, and student works from heena.",
      },
      { property: "og:url", content: "/gallery" },
    ],
    links: [{ rel: "canonical", href: "/gallery" }],
  }),
  component: Gallery,
});

function Gallery() {
  const { data } = useQuery({
    queryKey: ["artworks", "all"],
    queryFn: async () => {
      const { data } = await supabase
        .from("artworks")
        .select("*")
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const items: GalleryItem[] = useMemo(() => {
    if (data && data.length) {
      return data.map((a) => ({
        id: a.id,
        title: a.title,
        image_url: a.image_url,
        subcategory: a.subcategory,
        description: a.description,
      }));
    }
    return SAMPLE_ARTWORKS.map((a) => ({
      id: a.id,
      title: a.title,
      image_url: a.image,
      subcategory: a.subcategory ?? null,
      description: a.description ?? null,
    }));
  }, [data]);

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Portfolio"
        title="The full gallery"
        subtitle="Every piece, from large canvases to wearable art — together in one place."
      />
      <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-16">
        <GalleryGrid items={items} />
      </section>
    </SiteLayout>
  );
}
