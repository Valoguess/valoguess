import { AGENTS, type Agent } from "@/consts/agents";

export type SoloTraitDifficulty = "low" | "medium" | "high";

export interface SoloTraitDefinition {
  id: string;
  label: string;
  description: string;
  category: string;
  difficulty: SoloTraitDifficulty;
  imposterRule: string;
  matches: (agent: Agent) => boolean;
}

const SMOKE_AGENTS = new Set([
  "jett",
  "brimstone",
  "omen",
  "viper",
  "astra",
  "harbor",
  "clove",
  "cypher",
]);

const FLASH_AGENTS = new Set([
  "phoenix",
  "yoru",
  "reyna",
  "breach",
  "skye",
  "kayo",
  "gekko",
  "omen",
  "vyse",
]);

const HEAL_AGENTS = new Set(["phoenix", "reyna", "skye", "sage", "clove"]);

const TELEPORT_AGENTS = new Set(["yoru", "omen", "chamber", "waylay"]);

const MOLLY_AGENTS = new Set([
  "phoenix",
  "viper",
  "brimstone",
  "killjoy",
  "kayo",
  "gekko",
]);

const WALL_AGENTS = new Set([
  "phoenix",
  "viper",
  "harbor",
  "sage",
  "deadlock",
  "vyse",
  "neon",
  "astra",
]);

const REVEAL_AGENTS = new Set(["sova", "fade", "cypher", "skye", "kayo"]);

const STUN_AGENTS = new Set([
  "neon",
  "breach",
  "astra",
  "gekko",
  "tejo",
  "deadlock",
]);

const DRONE_OR_BOT_AGENTS = new Set([
  "sova",
  "skye",
  "raze",
  "killjoy",
  "gekko",
  "tejo",
  "cypher",
]);

const ULT_WEAPON_AGENTS = new Set([
  "jett",
  "raze",
  "neon",
  "sova",
  "chamber",
]);

const REVIVE_OR_RETURN_AGENTS = new Set(["phoenix", "sage", "clove", "kayo"]);

const TRAP_AGENTS = new Set([
  "cypher",
  "killjoy",
  "chamber",
  "deadlock",
  "vyse",
]);

const SLOW_AGENTS = new Set([
  "sage",
  "chamber",
  "waylay",
  "harbor",
  "deadlock",
]);

const MOVEMENT_BOOST_AGENTS = new Set([
  "jett",
  "raze",
  "neon",
  "yoru",
  "waylay",
  "reyna",
  "brimstone",
  "clove",
]);

export const ALL_AGENT_IDS: readonly string[] = AGENTS.map((agent) => agent.id);

export const AGENT_BY_ID: ReadonlyMap<string, Agent> = new Map(
  AGENTS.map((agent) => [agent.id, agent]),
);

export const SOLO_TRAITS: readonly SoloTraitDefinition[] = [
  {
    id: "role-duelist",
    label: "Is a Duelist",
    description: "Does this agent belong to the Duelist role?",
    category: "role",
    difficulty: "low",
    imposterRule: "All are Duelists",
    matches: (agent) => agent.role === "Duelist",
  },
  {
    id: "role-initiator",
    label: "Is an Initiator",
    description: "Does this agent belong to the Initiator role?",
    category: "role",
    difficulty: "low",
    imposterRule: "All are Initiators",
    matches: (agent) => agent.role === "Initiator",
  },
  {
    id: "role-controller",
    label: "Is a Controller",
    description: "Does this agent belong to the Controller role?",
    category: "role",
    difficulty: "low",
    imposterRule: "All are Controllers",
    matches: (agent) => agent.role === "Controller",
  },
  {
    id: "role-sentinel",
    label: "Is a Sentinel",
    description: "Does this agent belong to the Sentinel role?",
    category: "role",
    difficulty: "low",
    imposterRule: "All are Sentinels",
    matches: (agent) => agent.role === "Sentinel",
  },
  {
    id: "gender-female",
    label: "Female Agent",
    description: "Is this agent female?",
    category: "identity",
    difficulty: "low",
    imposterRule: "All are female agents",
    matches: (agent) => agent.gender === "Female",
  },
  {
    id: "gender-male",
    label: "Male Agent",
    description: "Is this agent male?",
    category: "identity",
    difficulty: "low",
    imposterRule: "All are male agents",
    matches: (agent) => agent.gender === "Male",
  },
  {
    id: "region-europe",
    label: "From Europe",
    description: "Does this agent come from Europe?",
    category: "origin",
    difficulty: "medium",
    imposterRule: "All are from Europe",
    matches: (agent) => agent.region === "Europe",
  },
  {
    id: "region-asia",
    label: "From Asia",
    description: "Does this agent come from Asia?",
    category: "origin",
    difficulty: "medium",
    imposterRule: "All are from Asia",
    matches: (agent) => agent.region === "Asia",
  },
  {
    id: "region-americas",
    label: "From the Americas",
    description: "Does this agent come from North or South America?",
    category: "origin",
    difficulty: "medium",
    imposterRule: "All are from the Americas",
    matches: (agent) =>
      agent.region === "North America" || agent.region === "South America",
  },
  {
    id: "region-africa",
    label: "From Africa",
    description: "Does this agent come from Africa?",
    category: "origin",
    difficulty: "high",
    imposterRule: "All are from Africa",
    matches: (agent) => agent.region === "Africa",
  },
  {
    id: "power-radiant",
    label: "Is a Radiant",
    description: "Are this agent's powers Radiant in origin?",
    category: "lore",
    difficulty: "medium",
    imposterRule: "All are Radiants",
    matches: (agent) => agent.powerSource === "Radiant",
  },
  {
    id: "power-tech",
    label: "Uses Tech Gear",
    description: "Does this agent rely on technology instead of Radiant powers?",
    category: "lore",
    difficulty: "medium",
    imposterRule: "All use Tech gear",
    matches: (agent) => agent.powerSource === "Tech",
  },
  {
    id: "era-launch-2020",
    label: "Released in 2020",
    description: "Did this agent release during VALORANT's launch year (2020)?",
    category: "era",
    difficulty: "medium",
    imposterRule: "All released in 2020",
    matches: (agent) => agent.releaseYear === 2020,
  },
  {
    id: "era-2021-2022",
    label: "Released in 2021–2022",
    description: "Did this agent release in 2021 or 2022?",
    category: "era",
    difficulty: "high",
    imposterRule: "All released in 2021–2022",
    matches: (agent) => agent.releaseYear === 2021 || agent.releaseYear === 2022,
  },
  {
    id: "era-2023-plus",
    label: "Released 2023 or Later",
    description: "Did this agent release in 2023 or newer?",
    category: "era",
    difficulty: "medium",
    imposterRule: "All released in 2023 or later",
    matches: (agent) => agent.releaseYear >= 2023,
  },
  {
    id: "has-smoke",
    label: "Has a Smoke",
    description: "Can this agent drop a smoke or vision-blocking dome?",
    category: "control",
    difficulty: "low",
    imposterRule: "All have a smoke",
    matches: (agent) => SMOKE_AGENTS.has(agent.id),
  },
  {
    id: "has-flash",
    label: "Has a Flash or Blind",
    description: "Can this agent flash or nearsight enemies?",
    category: "offense",
    difficulty: "low",
    imposterRule: "All have a flash or blind",
    matches: (agent) => FLASH_AGENTS.has(agent.id),
  },
  {
    id: "can-heal",
    label: "Can Heal",
    description: "Can this agent heal themselves or a teammate?",
    category: "support",
    difficulty: "low",
    imposterRule: "All can heal",
    matches: (agent) => HEAL_AGENTS.has(agent.id),
  },
  {
    id: "can-teleport",
    label: "Can Teleport",
    description: "Can this agent teleport across space?",
    category: "mobility",
    difficulty: "high",
    imposterRule: "All can teleport",
    matches: (agent) => TELEPORT_AGENTS.has(agent.id),
  },
  {
    id: "has-molly",
    label: "Has a Molly",
    description: "Can this agent throw a damage zone on the ground?",
    category: "offense",
    difficulty: "medium",
    imposterRule: "All have a molly",
    matches: (agent) => MOLLY_AGENTS.has(agent.id),
  },
  {
    id: "has-wall",
    label: "Can Make a Wall",
    description: "Can this agent create a wall or barrier?",
    category: "control",
    difficulty: "medium",
    imposterRule: "All can make a wall",
    matches: (agent) => WALL_AGENTS.has(agent.id),
  },
  {
    id: "can-reveal",
    label: "Can Reveal Enemies",
    description: "Can this agent scan or reveal enemy locations?",
    category: "information",
    difficulty: "medium",
    imposterRule: "All can reveal enemies",
    matches: (agent) => REVEAL_AGENTS.has(agent.id),
  },
  {
    id: "has-stun",
    label: "Has a Stun",
    description: "Can this agent concuss or stun enemies?",
    category: "control",
    difficulty: "high",
    imposterRule: "All have a stun",
    matches: (agent) => STUN_AGENTS.has(agent.id),
  },
  {
    id: "has-drone-or-bot",
    label: "Has a Drone or Bot",
    description: "Does this agent deploy a controllable scout or bot?",
    category: "information",
    difficulty: "medium",
    imposterRule: "All have a drone or bot",
    matches: (agent) => DRONE_OR_BOT_AGENTS.has(agent.id),
  },
  {
    id: "ultimate-is-weapon",
    label: "Ult Gives a Weapon",
    description: "Does this agent's ultimate equip a special weapon?",
    category: "offense",
    difficulty: "high",
    imposterRule: "All have a weapon ult",
    matches: (agent) => ULT_WEAPON_AGENTS.has(agent.id),
  },
  {
    id: "can-revive-or-return",
    label: "Can Revive or Self-Return",
    description: "Can this agent revive an ally or come back from death?",
    category: "support",
    difficulty: "high",
    imposterRule: "All can revive or return after death",
    matches: (agent) => REVIVE_OR_RETURN_AGENTS.has(agent.id),
  },
  {
    id: "has-trap",
    label: "Has a Trap",
    description: "Can this agent place a trap, trip, or defensive gadget?",
    category: "defense",
    difficulty: "medium",
    imposterRule: "All have a trap or gadget",
    matches: (agent) => TRAP_AGENTS.has(agent.id),
  },
  {
    id: "can-slow",
    label: "Can Slow Enemies",
    description: "Can this agent slow enemy movement?",
    category: "control",
    difficulty: "high",
    imposterRule: "All can slow enemies",
    matches: (agent) => SLOW_AGENTS.has(agent.id),
  },
  {
    id: "has-movement-boost",
    label: "Has a Mobility Ability",
    description: "Can this agent dash, speed boost, or leap rapidly?",
    category: "mobility",
    difficulty: "medium",
    imposterRule: "All have a mobility ability",
    matches: (agent) => MOVEMENT_BOOST_AGENTS.has(agent.id),
  },
];

const TRAIT_MAP = new Map<string, SoloTraitDefinition>(
  SOLO_TRAITS.map((trait) => [trait.id, trait]),
);

export function getSoloTraitById(traitId: string): SoloTraitDefinition | null {
  return TRAIT_MAP.get(traitId) ?? null;
}

export function evaluateSoloTrait(traitId: string, agentId: string): boolean {
  const trait = TRAIT_MAP.get(traitId);
  const agent = AGENT_BY_ID.get(agentId.toLowerCase());
  if (!trait || !agent) {
    return false;
  }
  return trait.matches(agent);
}
