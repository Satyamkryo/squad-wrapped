import { BrokenLink, SharedLink } from "@/components/Screens";
import { fetchSquad } from "@/lib/api";

export default async function SharedPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const squad = await fetchSquad(slug);
  if (!squad) return <BrokenLink />;
  return <SharedLink squad={squad} />;
}
