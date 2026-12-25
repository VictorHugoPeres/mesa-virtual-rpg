import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { requireMasterPage } from "@/lib/auth/masterPin";
import { SheetViewRouter } from "@/components/SheetViewRouter";

export const dynamic = "force-dynamic";

export default async function CharacterSheetPage({
  params,
}: {
  params: Promise<{ campaignId: string; id: string }>;
}) {
  const { campaignId, id } = await params;
  await requireMasterPage(`/mestre/${campaignId}/fichas/${id}`);

  const character = await prisma.character.findUnique({
    where: { id },
    include: { campaign: true },
  });

  if (!character || character.campaignId !== campaignId) {
    return notFound();
  }

  return (
    <SheetViewRouter
      systemId={character.campaign?.systemId}
      characterId={character.id}
      campaignId={campaignId}
      initialName={character.name}
      initialType={character.type}
      initialAvatarUrl={character.avatarUrl}
      initialDataRaw={character.data}
    />
  );
}
