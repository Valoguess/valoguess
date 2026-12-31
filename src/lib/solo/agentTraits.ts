import { AGENTS, type Agent } from "@/consts/agents";
import { seededShuffle } from "./prng";

export type SoloTraitDifficulty = "low" | "medium" | "high";
export type SoloTraitPool = "shared" | "daily" | "endless";

export interface SoloTraitDefinition {
  id: string;
  label: string;
  description: string;
  category: string;
  difficulty: SoloTraitDifficulty;
  pool: SoloTraitPool;
  salient?: boolean;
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

const ABILITY_DAMAGE_AGENTS = new Set([
  "phoenix",
  "raze",
  "breach",
  "sova",
  "viper",
  "brimstone",
  "killjoy",
  "kayo",
  "neon",
  "fade",
  "gekko",
  "deadlock",
  "vyse",
  "tejo",
]);

const ULT_SIX_ORBS = new Set(["phoenix", "reyna", "jett", "raze", "sage", "harbor", "cypher"]);
const ULT_SEVEN_ORBS = new Set([
  "omen",
  "brimstone",
  "astra",
  "skye",
  "kayo",
  "gekko",
  "deadlock",
  "iso",
  "clove",
  "yoru",
]);
const ULT_EIGHT_ORBS = new Set([
  "sova",
  "breach",
  "viper",
  "killjoy",
  "chamber",
  "fade",
  "neon",
  "vyse",
  "tejo",
  "waylay",
]);

const ULT_GLOBAL_OR_LONG = new Set([
  "omen",
  "astra",
  "brimstone",
  "sova",
  "cypher",
  "kayo",
]);

const ULT_AOE_CIRCLE_OR_CONE = new Set([
  "brimstone",
  "viper",
  "killjoy",
  "breach",
  "fade",
  "gekko",
  "harbor",
  "tejo",
  "waylay",
]);

const SIGNATURE_RECHARGE_BY_KILLS = new Set([
  "jett",
  "reyna",
  "phoenix",
  "raze",
  "neon",
  "yoru",
  "iso",
  "waylay",
]);

const SIGNATURE_RECHARGE_TIMER = new Set([
  "sova",
  "fade",
  "breach",
  "skye",
  "kayo",
  "gekko",
  "tejo",
  "omen",
  "brimstone",
  "viper",
  "astra",
  "harbor",
  "clove",
  "sage",
]);

const SUPPRESS_OR_DETAIN_AGENTS = new Set([
  "kayo",
  "killjoy",
  "gekko",
  "deadlock",
  "vyse",
  "iso",
]);

const VULNERABLE_OR_DECAY_AGENTS = new Set([
  "viper",
  "killjoy",
  "astra",
  "fade",
  "iso",
  "clove",
]);

const NEARSIGHT_AGENTS = new Set(["reyna", "omen", "fade", "vyse"]);

const TETHER_OR_PULL_AGENTS = new Set(["astra", "fade", "deadlock"]);

const SHIELD_OR_OVERHEAL_AGENTS = new Set(["reyna", "iso", "clove", "sage", "phoenix"]);

const VERTICAL_MOBILITY_AGENTS = new Set(["jett", "raze", "omen", "waylay"]);

const INVULN_OR_INVIS_AGENTS = new Set(["reyna", "yoru", "clove", "iso", "waylay"]);

const PLACEABLE_GADGET_AGENTS = new Set([
  "killjoy",
  "cypher",
  "chamber",
  "deadlock",
  "vyse",
  "yoru",
]);

const TEAM_BUFF_AGENTS = new Set([
  "brimstone",
  "skye",
  "sage",
  "kayo",
  "harbor",
]);

const PASSIVE_ABILITY_AGENTS = new Set([
  "jett",
  "phoenix",
  "viper",
  "astra",
  "kayo",
  "clove",
]);

const DOME_OR_ORB_SMOKE_AGENTS = new Set([
  "brimstone",
  "omen",
  "astra",
  "clove",
  "jett",
]);

const LINE_WALL_OR_SCREEN_AGENTS = new Set([
  "phoenix",
  "viper",
  "harbor",
  "neon",
  "astra",
]);

const RECHARGEABLE_INFO_AGENTS = new Set([
  "sova",
  "fade",
  "cypher",
  "skye",
  "kayo",
  "gekko",
]);

const SELF_ONLY_HEAL_AGENTS = new Set(["phoenix", "reyna", "clove"]);

const PRO_INITIATOR_FLASH_AGENTS = new Set([
  "breach",
  "skye",
  "kayo",
  "gekko",
]);

const ULT_TRANSFORMATION_AGENTS = new Set([
  "phoenix",
  "reyna",
  "yoru",
  "neon",
  "jett",
  "raze",
]);

const ULT_SUMMON_OR_DEVICE_AGENTS = new Set([
  "killjoy",
  "gekko",
  "viper",
  "chamber",
  "vyse",
]);

const DESTRUCTIBLE_RECON_AGENTS = new Set([
  "sova",
  "fade",
  "skye",
  "cypher",
  "killjoy",
  "gekko",
]);

const STIM_OR_HASTE_AGENTS = new Set([
  "brimstone",
  "neon",
  "reyna",
  "kayo",
  "clove",
  "waylay",
]);

const MULTI_CHARGE_FLASH_AGENTS = new Set([
  "breach",
  "skye",
  "kayo",
  "yoru",
  "reyna",
  "phoenix",
]);

const THROWABLE_GRENADE_AGENTS = new Set([
  "raze",
  "brimstone",
  "viper",
  "killjoy",
  "kayo",
  "gekko",
  "phoenix",
]);

const POST_PLANT_LINEUP_AGENTS = new Set([
  "brimstone",
  "viper",
  "sova",
  "killjoy",
  "kayo",
  "gekko",
  "tejo",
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
    pool: "shared",
    salient: true,
    imposterRule: "All are Duelists",
    matches: (agent) => agent.role === "Duelist",
  },
  {
    id: "role-initiator",
    label: "Is an Initiator",
    description: "Does this agent belong to the Initiator role?",
    category: "role",
    difficulty: "low",
    pool: "shared",
    salient: true,
    imposterRule: "All are Initiators",
    matches: (agent) => agent.role === "Initiator",
  },
  {
    id: "role-controller",
    label: "Is a Controller",
    description: "Does this agent belong to the Controller role?",
    category: "role",
    difficulty: "low",
    pool: "shared",
    salient: true,
    imposterRule: "All are Controllers",
    matches: (agent) => agent.role === "Controller",
  },
  {
    id: "role-sentinel",
    label: "Is a Sentinel",
    description: "Does this agent belong to the Sentinel role?",
    category: "role",
    difficulty: "low",
    pool: "shared",
    salient: true,
    imposterRule: "All are Sentinels",
    matches: (agent) => agent.role === "Sentinel",
  },
  {
    id: "gender-female",
    label: "Female Agent",
    description: "Is this agent female?",
    category: "identity",
    difficulty: "low",
    pool: "shared",
    salient: true,
    imposterRule: "All are female agents",
    matches: (agent) => agent.gender === "Female",
  },
  {
    id: "gender-male",
    label: "Male Agent",
    description: "Is this agent male?",
    category: "identity",
    difficulty: "low",
    pool: "shared",
    salient: true,
    imposterRule: "All are male agents",
    matches: (agent) => agent.gender === "Male",
  },
  {
    id: "region-europe",
    label: "From Europe",
    description: "Does this agent come from Europe?",
    category: "origin",
    difficulty: "medium",
    pool: "shared",
    salient: true,
    imposterRule: "All are from Europe",
    matches: (agent) => agent.region === "Europe",
  },
  {
    id: "region-asia",
    label: "From Asia",
    description: "Does this agent come from Asia?",
    category: "origin",
    difficulty: "medium",
    pool: "shared",
    salient: true,
    imposterRule: "All are from Asia",
    matches: (agent) => agent.region === "Asia",
  },
  {
    id: "region-americas",
    label: "From the Americas",
    description: "Does this agent come from North or South America?",
    category: "origin",
    difficulty: "medium",
    pool: "shared",
    salient: true,
    imposterRule: "All are from the Americas",
    matches: (agent) =>
      agent.region === "North America" || agent.region === "South America",
  },
  {
    id: "region-north-america",
    label: "From North America",
    description: "Does this agent come specifically from North America?",
    category: "origin",
    difficulty: "medium",
    pool: "endless",
    imposterRule: "All are from North America",
    matches: (agent) => agent.region === "North America",
  },
  {
    id: "region-africa",
    label: "From Africa",
    description: "Does this agent come from Africa?",
    category: "origin",
    difficulty: "high",
    pool: "daily",
    salient: true,
    imposterRule: "All are from Africa",
    matches: (agent) => agent.region === "Africa",
  },
  {
    id: "power-radiant",
    label: "Is a Radiant",
    description: "Are this agent's powers Radiant in origin?",
    category: "lore",
    difficulty: "medium",
    pool: "shared",
    salient: true,
    imposterRule: "All are Radiants",
    matches: (agent) => agent.powerSource === "Radiant",
  },
  {
    id: "power-tech",
    label: "Uses Tech Gear",
    description: "Does this agent rely on technology instead of Radiant powers?",
    category: "lore",
    difficulty: "medium",
    pool: "shared",
    salient: true,
    imposterRule: "All use Tech gear",
    matches: (agent) => agent.powerSource === "Tech",
  },
  {
    id: "era-launch-2020",
    label: "Released in 2020",
    description: "Did this agent release during VALORANT's launch year (2020)?",
    category: "era",
    difficulty: "medium",
    pool: "daily",
    imposterRule: "All released in 2020",
    matches: (agent) => agent.releaseYear === 2020,
  },
  {
    id: "era-2021-2022",
    label: "Released in 2021–2022",
    description: "Did this agent release in 2021 or 2022?",
    category: "era",
    difficulty: "high",
    pool: "daily",
    imposterRule: "All released in 2021–2022",
    matches: (agent) => agent.releaseYear === 2021 || agent.releaseYear === 2022,
  },
  {
    id: "era-2023-plus",
    label: "Released 2023 or Later",
    description: "Did this agent release in 2023 or newer?",
    category: "era",
    difficulty: "medium",
    pool: "endless",
    imposterRule: "All released in 2023 or later",
    matches: (agent) => agent.releaseYear >= 2023,
  },
  {
    id: "era-2024-plus",
    label: "Released 2024 or Later",
    description: "Did this agent release in 2024 or newer?",
    category: "era",
    difficulty: "high",
    pool: "endless",
    imposterRule: "All released in 2024 or later",
    matches: (agent) => agent.releaseYear >= 2024,
  },
  {
    id: "era-pre-2023",
    label: "Released Before 2023",
    description: "Did this agent release before 2023?",
    category: "era",
    difficulty: "medium",
    pool: "endless",
    imposterRule: "All released before 2023",
    matches: (agent) => agent.releaseYear < 2023,
  },
  {
    id: "has-smoke",
    label: "Has a Smoke",
    description: "Can this agent drop a smoke or vision-blocking dome?",
    category: "control",
    difficulty: "low",
    pool: "shared",
    salient: true,
    imposterRule: "All have a smoke",
    matches: (agent) => SMOKE_AGENTS.has(agent.id),
  },
  {
    id: "has-dome-smoke",
    label: "Has a Dome Smoke",
    description: "Can this agent deploy a spherical dome smoke?",
    category: "control",
    difficulty: "medium",
    pool: "endless",
    imposterRule: "All have a dome smoke",
    matches: (agent) => DOME_OR_ORB_SMOKE_AGENTS.has(agent.id),
  },
  {
    id: "has-flash",
    label: "Has a Flash or Blind",
    description: "Can this agent flash or nearsight enemies?",
    category: "offense",
    difficulty: "low",
    pool: "shared",
    salient: true,
    imposterRule: "All have a flash or blind",
    matches: (agent) => FLASH_AGENTS.has(agent.id),
  },
  {
    id: "has-multi-charge-flash",
    label: "Has 2+ Flash Charges",
    description: "Can this agent hold or throw multiple flashes per round?",
    category: "offense",
    difficulty: "high",
    pool: "endless",
    imposterRule: "All carry multi-charge flashes",
    matches: (agent) => MULTI_CHARGE_FLASH_AGENTS.has(agent.id),
  },
  {
    id: "can-heal",
    label: "Can Heal",
    description: "Can this agent heal themselves or a teammate?",
    category: "support",
    difficulty: "low",
    pool: "shared",
    salient: true,
    imposterRule: "All can heal",
    matches: (agent) => HEAL_AGENTS.has(agent.id),
  },
  {
    id: "self-only-heal",
    label: "Self-Heal Only",
    description: "Can this agent heal themselves but not allies?",
    category: "support",
    difficulty: "high",
    pool: "endless",
    imposterRule: "All can only self-heal",
    matches: (agent) => SELF_ONLY_HEAL_AGENTS.has(agent.id),
  },
  {
    id: "can-teleport",
    label: "Can Teleport",
    description: "Can this agent teleport across space?",
    category: "mobility",
    difficulty: "high",
    pool: "daily",
    salient: true,
    imposterRule: "All can teleport",
    matches: (agent) => TELEPORT_AGENTS.has(agent.id),
  },
  {
    id: "has-molly",
    label: "Has a Molly",
    description: "Can this agent throw a damage zone on the ground?",
    category: "offense",
    difficulty: "medium",
    pool: "shared",
    salient: true,
    imposterRule: "All have a molly",
    matches: (agent) => MOLLY_AGENTS.has(agent.id),
  },
  {
    id: "has-throwable-damage",
    label: "Has a Throwable Damage Utility",
    description: "Does this agent throw a grenade or molly that deals damage?",
    category: "offense",
    difficulty: "medium",
    pool: "endless",
    imposterRule: "All have throwable damage utility",
    matches: (agent) => THROWABLE_GRENADE_AGENTS.has(agent.id),
  },
  {
    id: "has-wall",
    label: "Can Make a Wall",
    description: "Can this agent create a wall or barrier?",
    category: "control",
    difficulty: "medium",
    pool: "shared",
    salient: true,
    imposterRule: "All can make a wall",
    matches: (agent) => WALL_AGENTS.has(agent.id),
  },
  {
    id: "has-line-screen",
    label: "Has a Line Wall / Screen",
    description: "Can this agent deploy a long straight or curving screen?",
    category: "control",
    difficulty: "high",
    pool: "endless",
    imposterRule: "All have a line wall or screen",
    matches: (agent) => LINE_WALL_OR_SCREEN_AGENTS.has(agent.id),
  },
  {
    id: "can-reveal",
    label: "Can Reveal Enemies",
    description: "Can this agent scan or reveal enemy locations?",
    category: "information",
    difficulty: "medium",
    pool: "shared",
    salient: true,
    imposterRule: "All can reveal enemies",
    matches: (agent) => REVEAL_AGENTS.has(agent.id),
  },
  {
    id: "has-destructible-recon",
    label: "Has Destructible Recon",
    description: "Can enemies shoot and break this agent's info tool?",
    category: "information",
    difficulty: "medium",
    pool: "endless",
    imposterRule: "All have destructible recon",
    matches: (agent) => DESTRUCTIBLE_RECON_AGENTS.has(agent.id),
  },
  {
    id: "has-rechargeable-info",
    label: "Info/Flash Recharges",
    description: "Does this agent's recon or flash ability recharge?",
    category: "information",
    difficulty: "high",
    pool: "endless",
    imposterRule: "All have rechargeable info/flash",
    matches: (agent) => RECHARGEABLE_INFO_AGENTS.has(agent.id),
  },
  {
    id: "has-stun",
    label: "Has a Stun",
    description: "Can this agent concuss or stun enemies?",
    category: "control",
    difficulty: "high",
    pool: "shared",
    salient: true,
    imposterRule: "All have a stun",
    matches: (agent) => STUN_AGENTS.has(agent.id),
  },
  {
    id: "has-drone-or-bot",
    label: "Has a Drone or Bot",
    description: "Does this agent deploy a controllable scout or bot?",
    category: "information",
    difficulty: "medium",
    pool: "daily",
    imposterRule: "All have a drone or bot",
    matches: (agent) => DRONE_OR_BOT_AGENTS.has(agent.id),
  },
  {
    id: "ultimate-is-weapon",
    label: "Ult Gives a Weapon",
    description: "Does this agent's ultimate equip a special weapon?",
    category: "offense",
    difficulty: "high",
    pool: "shared",
    salient: true,
    imposterRule: "All have a weapon ult",
    matches: (agent) => ULT_WEAPON_AGENTS.has(agent.id),
  },
  {
    id: "ult-cost-6",
    label: "6-Orb Ultimate",
    description: "Does this agent's ultimate cost 6 orbs?",
    category: "ultimate",
    difficulty: "high",
    pool: "endless",
    imposterRule: "All have a 6-orb ultimate",
    matches: (agent) => ULT_SIX_ORBS.has(agent.id),
  },
  {
    id: "ult-cost-7",
    label: "7-Orb Ultimate",
    description: "Does this agent's ultimate cost 7 orbs?",
    category: "ultimate",
    difficulty: "high",
    pool: "endless",
    imposterRule: "All have a 7-orb ultimate",
    matches: (agent) => ULT_SEVEN_ORBS.has(agent.id),
  },
  {
    id: "ult-cost-8",
    label: "8-Orb Ultimate",
    description: "Does this agent's ultimate cost 8 orbs?",
    category: "ultimate",
    difficulty: "high",
    pool: "endless",
    imposterRule: "All have an 8-orb ultimate",
    matches: (agent) => ULT_EIGHT_ORBS.has(agent.id),
  },
  {
    id: "ult-global-range",
    label: "Global / Long-Range Ult",
    description: "Can this agent's ultimate affect the map from far away?",
    category: "ultimate",
    difficulty: "medium",
    pool: "endless",
    imposterRule: "All have global or long-range ults",
    matches: (agent) => ULT_GLOBAL_OR_LONG.has(agent.id),
  },
  {
    id: "ult-aoe-zone",
    label: "Area-of-Effect Ult",
    description: "Does this agent's ultimate cover a large zone or cone?",
    category: "ultimate",
    difficulty: "medium",
    pool: "daily",
    imposterRule: "All have an area-of-effect ult",
    matches: (agent) => ULT_AOE_CIRCLE_OR_CONE.has(agent.id),
  },
  {
    id: "ult-transformation",
    label: "Self-Buff / Transform Ult",
    description: "Does this agent's ultimate empower or transform themselves?",
    category: "ultimate",
    difficulty: "medium",
    pool: "endless",
    imposterRule: "All have a self-buff or transform ult",
    matches: (agent) => ULT_TRANSFORMATION_AGENTS.has(agent.id),
  },
  {
    id: "ult-summon-device",
    label: "Summon / Deployable Ult",
    description: "Does this agent's ultimate deploy an object or creature?",
    category: "ultimate",
    difficulty: "high",
    pool: "endless",
    imposterRule: "All deploy a summon or device ult",
    matches: (agent) => ULT_SUMMON_OR_DEVICE_AGENTS.has(agent.id),
  },
  {
    id: "can-revive-or-return",
    label: "Can Revive or Self-Return",
    description: "Can this agent revive an ally or come back from death?",
    category: "support",
    difficulty: "high",
    pool: "daily",
    imposterRule: "All can revive or return after death",
    matches: (agent) => REVIVE_OR_RETURN_AGENTS.has(agent.id),
  },
  {
    id: "has-trap",
    label: "Has a Trap",
    description: "Can this agent place a trap, trip, or defensive gadget?",
    category: "defense",
    difficulty: "medium",
    pool: "shared",
    salient: true,
    imposterRule: "All have a trap or gadget",
    matches: (agent) => TRAP_AGENTS.has(agent.id),
  },
  {
    id: "has-placeable-gadget",
    label: "Places Persistent Gadgets",
    description: "Does this agent leave tech gadgets on the ground to trigger later?",
    category: "defense",
    difficulty: "medium",
    pool: "endless",
    imposterRule: "All place persistent gadgets",
    matches: (agent) => PLACEABLE_GADGET_AGENTS.has(agent.id),
  },
  {
    id: "can-slow",
    label: "Can Slow Enemies",
    description: "Can this agent slow enemy movement?",
    category: "control",
    difficulty: "high",
    pool: "daily",
    imposterRule: "All can slow enemies",
    matches: (agent) => SLOW_AGENTS.has(agent.id),
  },
  {
    id: "has-movement-boost",
    label: "Has a Mobility Ability",
    description: "Can this agent dash, speed boost, or leap rapidly?",
    category: "mobility",
    difficulty: "medium",
    pool: "shared",
    imposterRule: "All have a mobility ability",
    matches: (agent) => MOVEMENT_BOOST_AGENTS.has(agent.id),
  },
  {
    id: "has-vertical-mobility",
    label: "Vertical Mobility",
    description: "Can this agent boost vertically onto elevated boxes or ledges?",
    category: "mobility",
    difficulty: "high",
    pool: "endless",
    imposterRule: "All have vertical mobility",
    matches: (agent) => VERTICAL_MOBILITY_AGENTS.has(agent.id),
  },
  {
    id: "has-ability-damage",
    label: "Direct Ability Damage",
    description: "Does this agent have utility that deals direct HP damage?",
    category: "offense",
    difficulty: "low",
    pool: "endless",
    imposterRule: "All deal damage with abilities",
    matches: (agent) => ABILITY_DAMAGE_AGENTS.has(agent.id),
  },
  {
    id: "sig-recharge-kills",
    label: "Signature Resets on Kills",
    description: "Does this agent's signature ability recharge after getting 2 kills?",
    category: "mechanics",
    difficulty: "medium",
    pool: "endless",
    imposterRule: "All reset signature on kills",
    matches: (agent) => SIGNATURE_RECHARGE_BY_KILLS.has(agent.id),
  },
  {
    id: "sig-recharge-timer",
    label: "Signature Recharges on Timer",
    description: "Does this agent's signature ability regenerate over time?",
    category: "mechanics",
    difficulty: "medium",
    pool: "endless",
    imposterRule: "All have timer-recharging signatures",
    matches: (agent) => SIGNATURE_RECHARGE_TIMER.has(agent.id),
  },
  {
    id: "has-suppress-detain",
    label: "Can Suppress or Detain",
    description: "Can this agent disable enemy abilities or trap them in place?",
    category: "control",
    difficulty: "high",
    pool: "endless",
    imposterRule: "All can suppress or detain",
    matches: (agent) => SUPPRESS_OR_DETAIN_AGENTS.has(agent.id),
  },
  {
    id: "has-vulnerable-decay",
    label: "Applies Vulnerable or Decay",
    description: "Can this agent inflict vulnerable or decay debuffs?",
    category: "offense",
    difficulty: "high",
    pool: "endless",
    imposterRule: "All apply vulnerable or decay",
    matches: (agent) => VULNERABLE_OR_DECAY_AGENTS.has(agent.id),
  },
  {
    id: "has-nearsight",
    label: "Can Nearsight",
    description: "Can this agent limit enemies' sight radius with nearsight?",
    category: "control",
    difficulty: "high",
    pool: "endless",
    imposterRule: "All can nearsight enemies",
    matches: (agent) => NEARSIGHT_AGENTS.has(agent.id),
  },
  {
    id: "has-tether-pull",
    label: "Can Tether or Pull",
    description: "Can this agent pull or tether enemies together?",
    category: "control",
    difficulty: "high",
    pool: "endless",
    imposterRule: "All can tether or pull enemies",
    matches: (agent) => TETHER_OR_PULL_AGENTS.has(agent.id),
  },
  {
    id: "has-shield-overheal",
    label: "Grants Shield or Overheal",
    description: "Can this agent gain extra temporary shield or heal past 100 HP?",
    category: "support",
    difficulty: "high",
    pool: "endless",
    imposterRule: "All grant shield or self-sustain",
    matches: (agent) => SHIELD_OR_OVERHEAL_AGENTS.has(agent.id),
  },
  {
    id: "has-invuln-invis",
    label: "Can Go Intangible or Invisible",
    description: "Can this agent become invulnerable, intangible, or invisible?",
    category: "mobility",
    difficulty: "high",
    pool: "endless",
    imposterRule: "All can go intangible or invisible",
    matches: (agent) => INVULN_OR_INVIS_AGENTS.has(agent.id),
  },
  {
    id: "has-team-buff",
    label: "Has a Team Utility Buff",
    description: "Can this agent directly buff or heal teammates?",
    category: "support",
    difficulty: "medium",
    pool: "daily",
    imposterRule: "All can buff or heal teammates",
    matches: (agent) => TEAM_BUFF_AGENTS.has(agent.id),
  },
  {
    id: "has-passive",
    label: "Has a Passive Trait",
    description: "Does this agent have a notable passive mechanic?",
    category: "mechanics",
    difficulty: "high",
    pool: "endless",
    imposterRule: "All have a notable passive trait",
    matches: (agent) => PASSIVE_ABILITY_AGENTS.has(agent.id),
  },
  {
    id: "has-stim-haste",
    label: "Has Speed or Fire-Rate Boost",
    description: "Can this agent boost movement speed or combat fire rate?",
    category: "offense",
    difficulty: "high",
    pool: "endless",
    imposterRule: "All have a speed or stim boost",
    matches: (agent) => STIM_OR_HASTE_AGENTS.has(agent.id),
  },
  {
    id: "has-initiator-flash",
    label: "Is a Flashing Initiator",
    description: "Is this agent an Initiator equipped with a flash?",
    category: "offense",
    difficulty: "medium",
    pool: "endless",
    imposterRule: "All are flashing Initiators",
    matches: (agent) => PRO_INITIATOR_FLASH_AGENTS.has(agent.id),
  },
  {
    id: "has-postplant-lineup",
    label: "Strong Post-Plant Lineups",
    description: "Is this agent known for damaging spike post-plant lineups?",
    category: "mechanics",
    difficulty: "medium",
    pool: "daily",
    imposterRule: "All are known for post-plant lineups",
    matches: (agent) => POST_PLANT_LINEUP_AGENTS.has(agent.id),
  },
];

export const SALIENT_SOLO_TRAITS: readonly SoloTraitDefinition[] =
  SOLO_TRAITS.filter((trait) => Boolean(trait.salient));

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

export function isAmbiguousImposterQuartet(
  targetTrait: SoloTraitDefinition,
  quartet: readonly Agent[],
  imposterId: string,
): boolean {
  if (targetTrait.category !== "role") {
    const roleCounts = new Map<string, number>();
    for (const agent of quartet) {
      roleCounts.set(agent.role, (roleCounts.get(agent.role) ?? 0) + 1);
    }
    for (const count of roleCounts.values()) {
      if (count === 3) {
        return true;
      }
    }
  }

  for (const other of SALIENT_SOLO_TRAITS) {
    if (other.id === targetTrait.id) continue;
    const matches = quartet.filter((agent) => other.matches(agent));
    if (matches.length === 3) {
      const otherImposter = quartet.find((agent) => !other.matches(agent));
      if (otherImposter && otherImposter.id !== imposterId) {
        return true;
      }
    }
  }

  return false;
}

export function pickUnambiguousImposterQuartet(
  trait: SoloTraitDefinition,
  rng: () => number,
  blockedImposterIds: ReadonlySet<string>,
  maxAttempts = 60,
): { agentIds: string[]; imposterAgentId: string } | null {
  const matchingPool = AGENTS.filter((agent) => trait.matches(agent));
  const imposterPool = AGENTS.filter(
    (agent) => !trait.matches(agent) && !blockedImposterIds.has(agent.id),
  );

  if (matchingPool.length < 3 || imposterPool.length < 1) {
    return null;
  }

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const chosenMatching = seededShuffle(matchingPool, rng).slice(0, 3);
    const chosenImposter = seededShuffle(imposterPool, rng)[0]!;
    const quartet = [...chosenMatching, chosenImposter];

    if (!isAmbiguousImposterQuartet(trait, quartet, chosenImposter.id)) {
      return {
        agentIds: seededShuffle(
          quartet.map((agent) => agent.id),
          rng,
        ),
        imposterAgentId: chosenImposter.id,
      };
    }
  }

  return null;
}
