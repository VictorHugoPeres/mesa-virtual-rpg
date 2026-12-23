"use client";

import { FMCharacterData } from "@/systems/feiticeiros-e-maldicoes";
import { PrintHeader } from "./PrintHeader";
import { PrintSkillsAndWeapons } from "./PrintSkillsAndWeapons";
import { PrintCursedProfile } from "./PrintCursedProfile";
import { PrintExtras } from "./PrintExtras";

interface PrintableSheetProps {
  name: string;
  type: string;
  avatarUrl?: string | null;
  data: FMCharacterData;
}

export function PrintableSheet({ name, type, avatarUrl, data }: PrintableSheetProps) {
  return (
    <article className="hidden print:block bg-white text-zinc-900 w-full text-[10px] leading-snug space-y-3">
      <PrintHeader name={name} type={type} avatarUrl={avatarUrl} data={data} />
      <PrintSkillsAndWeapons data={data} />
      <PrintCursedProfile data={data} />
      <PrintExtras data={data} />
    </article>
  );
}
