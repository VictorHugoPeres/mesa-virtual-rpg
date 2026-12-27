import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getServerSystem } from "@/core/systems-registry/server";
import { MobilePlayerWorkspace } from "@/core/player/MobilePlayerWorkspace";

interface PageProps {
  params: Promise<{ campaignId: string; characterId: string }>;
}

export const dynamic = "force-dynamic";

export default async function MobileCharacterPage({ params }: PageProps) {
  const { campaignId, characterId } = await params;

  const character = await prisma.character.findFirst({
    where: { id: characterId, campaignId },
    include: { campaign: { select: { systemId: true } } },
  });

  if (!character) {
    notFound();
  }

  const systemId = character.campaign?.systemId;
  const system = getServerSystem(systemId);

  let sheet;
  try {
    sheet = system.adapters.parseCharacter(character.data);
  } catch (err) {
    console.error("Erro ao fazer parse da ficha:", err);
    notFound();
  }

  return (
    <MobilePlayerWorkspace
      campaignId={campaignId}
      systemId={systemId}
      characterId={character.id}
      characterName={character.name}
      initialAvatarUrl={character.avatarUrl}
      initialSheet={sheet}
    />
  );
}
