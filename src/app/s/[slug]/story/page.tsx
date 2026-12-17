import { BrokenLink } from "@/components/Screens";
import Story from "@/components/Story";
import { fetchSquad } from "@/lib/api";

export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const squad = await fetchSquad(slug);
  if (!squad) return <BrokenLink />;
  return <Story squad={squad} />;
}
