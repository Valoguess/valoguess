export type ThirdWheelIdeaCategory = "Vibe" | "Kit" | "Look" | "Meta";

export interface ThirdWheelClueIdea {
  id: string;
  text: string;
  category: ThirdWheelIdeaCategory;
  defaultAnswer: "HINT" | "YES" | "NO";
}

export const THIRD_WHEEL_IDEA_CATEGORIES: ("All" | ThirdWheelIdeaCategory)[] = [
  "All",
  "Vibe",
  "Kit",
  "Look",
  "Meta",
];

export const THIRD_WHEEL_CLUE_IDEAS: ThirdWheelClueIdea[] = [
  {
    id: "vibe-instalock",
    text: "Insta-locked in ranked all the time",
    category: "Vibe",
    defaultAnswer: "HINT",
  },
  {
    id: "vibe-voiceline",
    text: "Has an iconic voiceline everyone knows",
    category: "Vibe",
    defaultAnswer: "HINT",
  },
  {
    id: "vibe-main-character",
    text: "Main character energy",
    category: "Vibe",
    defaultAnswer: "HINT",
  },
  {
    id: "vibe-hated",
    text: "Everyone hates playing against this agent",
    category: "Vibe",
    defaultAnswer: "HINT",
  },
  {
    id: "vibe-clutch",
    text: "Best agent for clutching 1vX",
    category: "Vibe",
    defaultAnswer: "HINT",
  },
  {
    id: "vibe-lurk",
    text: "Usually lurks while the team entries",
    category: "Vibe",
    defaultAnswer: "HINT",
  },
  {
    id: "vibe-entry",
    text: "Built for aggressive entry plays",
    category: "Vibe",
    defaultAnswer: "HINT",
  },
  {
    id: "kit-flash",
    text: "Has a flash or blind",
    category: "Kit",
    defaultAnswer: "YES",
  },
  {
    id: "kit-heal",
    text: "Can heal or revive teammates",
    category: "Kit",
    defaultAnswer: "YES",
  },
  {
    id: "kit-mobility",
    text: "Has a dash, leap, or teleport",
    category: "Kit",
    defaultAnswer: "YES",
  },
  {
    id: "kit-smoke",
    text: "Drops a smoke or wall to block vision",
    category: "Kit",
    defaultAnswer: "YES",
  },
  {
    id: "kit-molly",
    text: "Throws a molly or damaging grenade",
    category: "Kit",
    defaultAnswer: "YES",
  },
  {
    id: "kit-deployable",
    text: "Has a turret, bot, or trap",
    category: "Kit",
    defaultAnswer: "YES",
  },
  {
    id: "kit-stun",
    text: "Can stun or concuss enemies",
    category: "Kit",
    defaultAnswer: "YES",
  },
  {
    id: "kit-recon",
    text: "Can scout or reveal enemies",
    category: "Kit",
    defaultAnswer: "YES",
  },
  {
    id: "kit-ult",
    text: "Ultimate can flip the whole round",
    category: "Kit",
    defaultAnswer: "HINT",
  },
  {
    id: "kit-slow",
    text: "Has an ability that slows enemies",
    category: "Kit",
    defaultAnswer: "YES",
  },
  {
    id: "look-mask",
    text: "Wears a mask, hood, or visor",
    category: "Look",
    defaultAnswer: "YES",
  },
  {
    id: "look-radiant",
    text: "Uses Radiant powers instead of tech",
    category: "Look",
    defaultAnswer: "YES",
  },
  {
    id: "look-tech",
    text: "Relies on gadgets and tech",
    category: "Look",
    defaultAnswer: "YES",
  },
  {
    id: "look-glow",
    text: "Has glowing eyes or energy",
    category: "Look",
    defaultAnswer: "YES",
  },
  {
    id: "look-launch",
    text: "Part of the original 2020 launch roster",
    category: "Look",
    defaultAnswer: "YES",
  },
  {
    id: "look-recent",
    text: "Added to VALORANT after 2022",
    category: "Look",
    defaultAnswer: "YES",
  },
  {
    id: "meta-open-maps",
    text: "Strong pick on big open maps",
    category: "Meta",
    defaultAnswer: "HINT",
  },
  {
    id: "meta-solo-site",
    text: "Great at holding a site solo",
    category: "Meta",
    defaultAnswer: "HINT",
  },
  {
    id: "meta-post-plant",
    text: "Scary in post-plant situations",
    category: "Meta",
    defaultAnswer: "HINT",
  },
  {
    id: "meta-vct",
    text: "Popular pick in VCT pro play",
    category: "Meta",
    defaultAnswer: "HINT",
  },
  {
    id: "meta-hard",
    text: "Hard to master, deadly in good hands",
    category: "Meta",
    defaultAnswer: "HINT",
  },
];
