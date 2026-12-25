export type PlayerBannerCategory =
  | "Meme"
  | "Cute"
  | "Fun"
  | "Tactical"
  | "Collection";

export interface PlayerBanner {
  id: string;
  name: string;
  category: PlayerBannerCategory;
  cardPath: string;
  widePath: string;
  largePath: string;
}

const BANNER_ENTRIES: Array<{
  id: string;
  name: string;
  category: PlayerBannerCategory;
}> = [
  { id: "savewidejoy", name: "#SAVEWIDEJOY", category: "Meme" },
  { id: "aimbot", name: "100% Aimbot", category: "Meme" },
  { id: "9-lives", name: "9 Lives", category: "Cute" },
  { id: "cat-and-mouse", name: "Cat and Mouse", category: "Cute" },
  { id: "chicken-noir", name: "Chicken Noir", category: "Fun" },
  { id: "clutch", name: "Clutch", category: "Tactical" },
  { id: "doodle-buds", name: "Doodle Buds", category: "Cute" },
  { id: "glitchpop", name: "Glitchpop", category: "Collection" },
  { id: "kuronami", name: "Kuronami", category: "Collection" },
  { id: "mystbloom", name: "Mystbloom", category: "Collection" },
  { id: "oni", name: "Oni", category: "Collection" },
  { id: "pauls-pizza-party", name: "Paul's Pizza Party", category: "Fun" },
  { id: "penguin-precision", name: "Penguin Precision", category: "Cute" },
  { id: "polyfrog", name: "POLYfrog", category: "Cute" },
  { id: "reaver", name: "Reaver", category: "Collection" },
  { id: "tactibear", name: "PlayZilla Tactibear", category: "Fun" },
];

export const PLAYER_BANNERS: PlayerBanner[] = BANNER_ENTRIES.map((entry) => ({
  id: entry.id,
  name: entry.name,
  category: entry.category,
  cardPath: `/banners/${entry.id}/card.webp`,
  widePath: `/banners/${entry.id}/wide.webp`,
  largePath: `/banners/${entry.id}/large.webp`,
}));

export const DEFAULT_BANNER_ID = "savewidejoy";

export function getPlayerBanner(id?: string | null): PlayerBanner {
  if (!id) {
    return PLAYER_BANNERS[0]!;
  }

  const exact = PLAYER_BANNERS.find((b) => b.id === id);
  if (exact) {
    return exact;
  }

  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return PLAYER_BANNERS[hash % PLAYER_BANNERS.length]!;
}

export function getPlayerBannerPath(
  id?: string | null,
  variant: "card" | "wide" | "large" = "large",
): string {
  const banner = getPlayerBanner(id);
  if (variant === "card") return banner.cardPath;
  if (variant === "wide") return banner.widePath;
  return banner.largePath;
}
