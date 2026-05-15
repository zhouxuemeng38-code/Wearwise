"use client";

import type { Outfit } from "@/types/outfit";
import { OutfitCard } from "./outfit-card";

type OutfitListProps = {
  outfits: Outfit[];
};

export function OutfitList({ outfits }: OutfitListProps) {
  return (
    <div className="space-y-4">
      {outfits.map((outfit, index) => (
        <OutfitCard key={outfit.id} outfit={outfit} index={index} />
      ))}
    </div>
  );
}
