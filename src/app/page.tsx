import Link from "next/link";
import { Smartphone } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { NewCampaignModal } from "@/components/NewCampaignModal";
import { ImportCampaignButton } from "@/components/ImportCampaignButton";
import { MasterLockButton } from "@/components/MasterLockButton";
import { CampaignCard } from "@/components/CampaignCard";
import { BrandLogo, D20Icon } from "@/components/BrandLogo";
import { isMasterPinEnabled, requireMasterPage } from "@/lib/auth/masterPin";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await requireMasterPage("/");
  const pinEnabled = isMasterPinEnabled();

  const campaigns = await prisma.campaign.findMany({
    include: {
      characters: { select: { id: true, name: true } },
      sessions: { select: { id: true, number: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="min-h-screen p-6 max-w-4xl mx-auto">
      {/* Header com a Logo Oficial D20 */}
      <header className="mb-10 text-center flex flex-col items-center">
        <BrandLogo variant="hero" size="xl" />
      </header>

      {/* Lista de Campanhas */}
      <section>
        <div className="flex items-center justify-between gap-2 mb-6">
          <h2 className="text-xl font-semibold text-zinc-100">Campanhas</h2>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/jogador"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#14161A] hover:bg-[#1A1D24] border border-[#23272F] text-zinc-200 transition-colors"
            >
              <Smartphone className="w-3.5 h-3.5 text-zinc-400" />
              Portal do Jogador
            </Link>
            <ImportCampaignButton />
            {pinEnabled && <MasterLockButton />}
            <NewCampaignModal />
          </div>
        </div>

        {campaigns.length === 0 ? (
          <div className="text-center py-16 text-zinc-500">
            <D20Icon size={48} className="mx-auto mb-4 opacity-25 text-rose-500" />
            <p className="text-sm font-medium text-zinc-400">Nenhuma campanha encontrada.</p>
            <p className="text-xs mt-1 text-zinc-500">
              Clique em Nova Campanha para começar sua primeira mesa.
            </p>
          </div>
        ) : (
          <div className="grid gap-3.5">
            {campaigns.map((campaign) => (
              <CampaignCard key={campaign.id} campaign={campaign} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
