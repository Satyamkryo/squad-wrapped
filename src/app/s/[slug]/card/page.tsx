import Card from "@/components/Card";
import { BrokenLink } from "@/components/Screens";
import { fetchSquad } from "@/lib/api";

export default async function CardPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const squad = await fetchSquad(slug);
  if (!squad) return <BrokenLink />;
  return <Card squad={squad} />;
}
