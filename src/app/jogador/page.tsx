import { prisma } from "@/lib/prisma";
import { MobileCampaignSelector } from "@/core/player/MobileCampaignSelector";

export const dynamic = "force-dynamic";

export default async function MobileCampaignsPage() {
  const campaigns = await prisma.campaign.findMany({
    include: {
      characters: {
        where: { type: "PC" },
        select: { id: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const items = campaigns.map((c) => ({
    id: c.id,
    name: c.name,
    system:
      c.systemId === "feiticeiros-e-maldicoes"
        ? "Feiticeiros & Maldições"
        : c.systemId,
    createdAt: c.createdAt.toISOString(),
    pcCount: c.characters.length,
  }));

  return <MobileCampaignSelector campaigns={items} />;
}
