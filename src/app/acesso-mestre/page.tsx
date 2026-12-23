import Link from "next/link";
import { Smartphone } from "lucide-react";
import { redirect } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";
import { MasterPinForm } from "@/components/MasterPinForm";
import { isMasterAuthorized, isMasterPinEnabled } from "@/lib/auth/masterPin";

export const dynamic = "force-dynamic";

export default async function MasterAccessPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const nextPath = next && next.startsWith("/") ? next : "/";

  if (!isMasterPinEnabled() || (await isMasterAuthorized())) {
    redirect(nextPath);
  }

  return (
    <main className="min-h-screen bg-[#0B0C0E] flex flex-col items-center justify-center p-6 gap-6">
      <BrandLogo variant="hero" size="xl" />
      <MasterPinForm nextPath={nextPath} />
      <Link
        href="/jogador"
        className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
      >
        <Smartphone className="w-3.5 h-3.5" />
        Ir para o Portal do Jogador
      </Link>
    </main>
  );
}
