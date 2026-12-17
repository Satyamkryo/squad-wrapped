"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import Loading from "@/components/Loading";

function WrapInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const squad = (sp.get("squad") || "Our Squad").trim().slice(0, 40) || "Our Squad";
  const seen = new Set<string>();
  const usernames: string[] = [];
  for (const raw of sp.getAll("u")) {
    const u = raw.trim().toLowerCase().replace(/^@/, "");
    if (u && !seen.has(u)) {
      seen.add(u);
      usernames.push(u);
    }
  }
  const valid = usernames.length >= 2 && usernames.length <= 8;

  useEffect(() => {
    if (!valid) router.replace("/");
  }, [valid, router]);

  if (!valid) return null;
  return <Loading squadName={squad} usernames={usernames} />;
}

export default function WrapPage() {
  return (
    <Suspense fallback={<main className="screen" aria-busy="true" />}>
      <WrapInner />
    </Suspense>
  );
}
