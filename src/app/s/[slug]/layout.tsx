import type { Metadata } from "next";
import { fetchSquad } from "@/lib/api";

type Props = { params: Promise<{ slug: string }>; children: React.ReactNode };

export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const { slug } = await params;
  const squad = await fetchSquad(slug);
  if (!squad) {
    return {
      title: { absolute: "Nothing to unwrap here — Squad Wrapped" },
      description: "Check the link, or wrap a new squad on Squad Wrapped.",
    };
  }
  const title = `${squad.squadName} — Squad Wrapped ${squad.year}`;
  const description = squad.summary;
  const ogImage = `/s/${squad.slug}/opengraph-image`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/s/${squad.slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      url: `/s/${squad.slug}`,
      images: [{ url: ogImage, width: 1200, height: 630, alt: `${squad.squadName} — Squad Wrapped ${squad.year}` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default function SlugLayout({ children }: Props) {
  return children;
}
