import type { AgentAbilityEntry } from "./types";

interface RawAbility {
  slot: "C" | "Q" | "E" | "X";
  name: string;
  shortHint: string;
  difficulty?: "easy" | "medium" | "hard";
}

const RAW_ABILITIES: Record<string, RawAbility[]> = {
  jett: [
    { slot: "C", name: "Cloudburst", shortHint: "Curveable brief smoke", difficulty: "easy" },
    { slot: "Q", name: "Updraft", shortHint: "High vertical jump", difficulty: "easy" },
    { slot: "E", name: "Tailwind", shortHint: "Quick directional dash", difficulty: "easy" },
    { slot: "X", name: "Blade Storm", shortHint: "Throwing knives ult", difficulty: "easy" },
  ],
  reyna: [
    { slot: "C", name: "Leer", shortHint: "Destructible nearsight eye", difficulty: "easy" },
    { slot: "Q", name: "Devour", shortHint: "Self-heal from soul orb", difficulty: "easy" },
    { slot: "E", name: "Dismiss", shortHint: "Intangible escape orb", difficulty: "easy" },
    { slot: "X", name: "Empress", shortHint: "Frenzy auto-heal ult", difficulty: "easy" },
  ],
  phoenix: [
    { slot: "C", name: "Blaze", shortHint: "Curving wall of fire", difficulty: "easy" },
    { slot: "Q", name: "Curveball", shortHint: "Corner-curving flash", difficulty: "easy" },
    { slot: "E", name: "Hot Hands", shortHint: "Fireball molly & heal", difficulty: "easy" },
    { slot: "X", name: "Run It Back", shortHint: "Respawn anchor ult", difficulty: "easy" },
  ],
  raze: [
    { slot: "C", name: "Boom Bot", shortHint: "Bouncing explosive scout", difficulty: "easy" },
    { slot: "Q", name: "Blast Pack", shortHint: "Satchel jump charge", difficulty: "easy" },
    { slot: "E", name: "Paint Shells", shortHint: "Cluster grenade", difficulty: "easy" },
    { slot: "X", name: "Showstopper", shortHint: "Rocket launcher ult", difficulty: "easy" },
  ],
  neon: [
    { slot: "C", name: "Fast Lane", shortHint: "Twin electric lane walls", difficulty: "easy" },
    { slot: "Q", name: "Relay Bolt", shortHint: "Double-bounce stun", difficulty: "medium" },
    { slot: "E", name: "High Gear", shortHint: "Sprint & combat slide", difficulty: "easy" },
    { slot: "X", name: "Overdrive", shortHint: "Lightning beam ult", difficulty: "easy" },
  ],
  yoru: [
    { slot: "C", name: "Fakeout", shortHint: "Decoy clone flash", difficulty: "medium" },
    { slot: "Q", name: "Blindside", shortHint: "Bouncing flash fragment", difficulty: "medium" },
    { slot: "E", name: "Gatecrash", shortHint: "Rift tether teleport", difficulty: "easy" },
    { slot: "X", name: "Dimensional Drift", shortHint: "Invisible mask ult", difficulty: "easy" },
  ],
  iso: [
    { slot: "C", name: "Contingency", shortHint: "Moving bulletproof wall", difficulty: "medium" },
    { slot: "Q", name: "Undercut", shortHint: "Vulnerable wave bolt", difficulty: "medium" },
    { slot: "E", name: "Double Tap", shortHint: "Shield orb on kill", difficulty: "easy" },
    { slot: "X", name: "Kill Contract", shortHint: "1v1 duel arena ult", difficulty: "easy" },
  ],
  waylay: [
    { slot: "C", name: "Saturate", shortHint: "Hinder slow explosion", difficulty: "hard" },
    { slot: "Q", name: "Lightspeed", shortHint: "Double prism dash", difficulty: "medium" },
    { slot: "E", name: "Refract", shortHint: "Rewind beacon snapback", difficulty: "hard" },
    { slot: "X", name: "Convergent Paths", shortHint: "Afterimage beam ult", difficulty: "hard" },
  ],
  hush: [
    { slot: "C", name: "Flow", shortHint: "Anchor dash propel", difficulty: "hard" },
    { slot: "Q", name: "Flashbulb", shortHint: "Crosshair-guided flash orb", difficulty: "hard" },
    { slot: "E", name: "Displacement", shortHint: "Crosshair-guided displace orb", difficulty: "hard" },
    { slot: "X", name: "Suspension", shortHint: "Steerable levitation ult", difficulty: "hard" },
  ],
  sova: [
    { slot: "C", name: "Owl Drone", shortHint: "Piloted tag-dart drone", difficulty: "easy" },
    { slot: "Q", name: "Shock Bolt", shortHint: "Bouncing damage arrow", difficulty: "easy" },
    { slot: "E", name: "Recon Bolt", shortHint: "Wall-bounce scan arrow", difficulty: "easy" },
    { slot: "X", name: "Hunter's Fury", shortHint: "Three wall-piercing beams", difficulty: "easy" },
  ],
  fade: [
    { slot: "C", name: "Prowler", shortHint: "Tracking nearsight beast", difficulty: "medium" },
    { slot: "Q", name: "Seize", shortHint: "Tether decay orb", difficulty: "medium" },
    { slot: "E", name: "Haunt", shortHint: "Nightmare reveal eye", difficulty: "easy" },
    { slot: "X", name: "Nightfall", shortHint: "Deafen trail wave ult", difficulty: "medium" },
  ],
  breach: [
    { slot: "C", name: "Aftershock", shortHint: "Through-wall fusion blast", difficulty: "medium" },
    { slot: "Q", name: "Flashpoint", shortHint: "Through-wall flash", difficulty: "easy" },
    { slot: "E", name: "Fault Line", shortHint: "Seismic stun line", difficulty: "easy" },
    { slot: "X", name: "Rolling Thunder", shortHint: "Wide quake knockup ult", difficulty: "easy" },
  ],
  skye: [
    { slot: "C", name: "Regrowth", shortHint: "Team aura heal", difficulty: "easy" },
    { slot: "Q", name: "Trailblazer", shortHint: "Piloted Tasmanian tiger", difficulty: "medium" },
    { slot: "E", name: "Guiding Light", shortHint: "Steering flash hawk", difficulty: "easy" },
    { slot: "X", name: "Seekers", shortHint: "Three tracking tendrils", difficulty: "medium" },
  ],
  kayo: [
    { slot: "C", name: "FRAG/ment", shortHint: "Pulsing explosive zone", difficulty: "medium" },
    { slot: "Q", name: "FLASH/drive", shortHint: "Pop-flash grenade", difficulty: "easy" },
    { slot: "E", name: "ZERO/point", shortHint: "Suppressing knife", difficulty: "easy" },
    { slot: "X", name: "NULL/cmd", shortHint: "Pulse suppress revive ult", difficulty: "easy" },
  ],
  gekko: [
    { slot: "C", name: "Mosh Pit", shortHint: "Delayed splash molly", difficulty: "medium" },
    { slot: "Q", name: "Wingman", shortHint: "Plants/defuses spike buddy", difficulty: "easy" },
    { slot: "E", name: "Dizzy", shortHint: "Plasma blind creature", difficulty: "easy" },
    { slot: "X", name: "Thrash", shortHint: "Steerable detain shark", difficulty: "medium" },
  ],
  tejo: [
    { slot: "C", name: "Stealth Drone", shortHint: "Suppressing recon drone", difficulty: "hard" },
    { slot: "Q", name: "Special Delivery", shortHint: "Sticky concuss grenade", difficulty: "medium" },
    { slot: "E", name: "Guided Salvo", shortHint: "Map-targeted missile strikes", difficulty: "hard" },
    { slot: "X", name: "Armageddon", shortHint: "Rolling artillery wave ult", difficulty: "hard" },
  ],
  omen: [
    { slot: "C", name: "Shrouded Step", shortHint: "Short shadow teleport", difficulty: "easy" },
    { slot: "Q", name: "Paranoia", shortHint: "Through-wall blind orb", difficulty: "easy" },
    { slot: "E", name: "Dark Cover", shortHint: "Rechargeable hollow smoke", difficulty: "easy" },
    { slot: "X", name: "From the Shadows", shortHint: "Map-wide teleport ult", difficulty: "easy" },
  ],
  viper: [
    { slot: "C", name: "Snake Bite", shortHint: "Acid vulnerable pool", difficulty: "medium" },
    { slot: "Q", name: "Poison Cloud", shortHint: "Reusable gas orb smoke", difficulty: "easy" },
    { slot: "E", name: "Toxic Screen", shortHint: "Long toxic gas wall", difficulty: "easy" },
    { slot: "X", name: "Viper's Pit", shortHint: "Huge decay cloud ult", difficulty: "easy" },
  ],
  brimstone: [
    { slot: "C", name: "Stim Beacon", shortHint: "Speed & fire-rate pad", difficulty: "easy" },
    { slot: "Q", name: "Incendiary", shortHint: "Bouncing fire molly", difficulty: "easy" },
    { slot: "E", name: "Sky Smoke", shortHint: "Pad-targeted thick smokes", difficulty: "easy" },
    { slot: "X", name: "Orbital Strike", shortHint: "Sky laser beam ult", difficulty: "easy" },
  ],
  astra: [
    { slot: "C", name: "Gravity Well", shortHint: "Pulling vulnerable vortex", difficulty: "medium" },
    { slot: "Q", name: "Nova Pulse", shortHint: "Star concuss detonation", difficulty: "medium" },
    { slot: "E", name: "Nebula", shortHint: "Cosmic star smoke", difficulty: "easy" },
    { slot: "X", name: "Cosmic Divide", shortHint: "Map-splitting sound wall", difficulty: "medium" },
  ],
  harbor: [
    { slot: "C", name: "Cascade", shortHint: "Moving slowing water wave", difficulty: "medium" },
    { slot: "Q", name: "Cove", shortHint: "Bullet-blocking water dome", difficulty: "medium" },
    { slot: "E", name: "High Tide", shortHint: "Bendable water wall", difficulty: "easy" },
    { slot: "X", name: "Reckoning", shortHint: "Rolling geyser stun ult", difficulty: "medium" },
  ],
  clove: [
    { slot: "C", name: "Pick-me-up", shortHint: "Overheal speed absorb", difficulty: "medium" },
    { slot: "Q", name: "Meddle", shortHint: "Decay fragment orb", difficulty: "medium" },
    { slot: "E", name: "Ruse", shortHint: "Post-death smoke", difficulty: "easy" },
    { slot: "X", name: "Not Dead Yet", shortHint: "Self-revive butterfly ult", difficulty: "easy" },
  ],
  miks: [
    { slot: "C", name: "M-pulse", shortHint: "Toggleable concuss or heal orb", difficulty: "hard" },
    { slot: "Q", name: "Harmonize", shortHint: "Ally & self stim + haste buff", difficulty: "hard" },
    { slot: "E", name: "Waveform", shortHint: "Tactical map smoke placement", difficulty: "hard" },
    { slot: "X", name: "Bassquake", shortHint: "Deafening knockback wave ult", difficulty: "hard" },
  ],
  killjoy: [
    { slot: "C", name: "Nanoswarm", shortHint: "Remote hidden bot molly", difficulty: "easy" },
    { slot: "Q", name: "Alarmbot", shortHint: "Vulnerable chase bot", difficulty: "easy" },
    { slot: "E", name: "Turret", shortHint: "Auto-tracking 180° gun", difficulty: "easy" },
    { slot: "X", name: "Lockdown", shortHint: "Massive detain device ult", difficulty: "easy" },
  ],
  cypher: [
    { slot: "C", name: "Trapwire", shortHint: "Tethering reveal trip", difficulty: "easy" },
    { slot: "Q", name: "Cyber Cage", shortHint: "Triggerable hollow smoke", difficulty: "easy" },
    { slot: "E", name: "Spycam", shortHint: "Remote tag-dart camera", difficulty: "easy" },
    { slot: "X", name: "Neural Theft", shortHint: "Corpse-reveal hat ult", difficulty: "easy" },
  ],
  sage: [
    { slot: "C", name: "Barrier Orb", shortHint: "Solid fortified ice wall", difficulty: "easy" },
    { slot: "Q", name: "Slow Orb", shortHint: "Icy slow field", difficulty: "easy" },
    { slot: "E", name: "Healing Orb", shortHint: "Ally or self heal", difficulty: "easy" },
    { slot: "X", name: "Resurrection", shortHint: "Bring back dead ally", difficulty: "easy" },
  ],
  chamber: [
    { slot: "C", name: "Trademark", shortHint: "Slow-field trip trap", difficulty: "medium" },
    { slot: "Q", name: "Headhunter", shortHint: "Heavy sidearm pistol", difficulty: "easy" },
    { slot: "E", name: "Rendezvous", shortHint: "Anchor teleport beacon", difficulty: "easy" },
    { slot: "X", name: "Tour De Force", shortHint: "Custom sniper rifle ult", difficulty: "easy" },
  ],
  deadlock: [
    { slot: "C", name: "GravNet", shortHint: "Crouch-forcing net grenade", difficulty: "medium" },
    { slot: "Q", name: "Sonic Sensor", shortHint: "Sound-triggered stun trap", difficulty: "medium" },
    { slot: "E", name: "Barrier Mesh", shortHint: "Cross-shaped laser wall", difficulty: "medium" },
    { slot: "X", name: "Annihilation", shortHint: "Nanowire cocoon pull ult", difficulty: "medium" },
  ],
  vyse: [
    { slot: "C", name: "Razorvine", shortHint: "Damage-on-move metal thorns", difficulty: "hard" },
    { slot: "Q", name: "Shear", shortHint: "Indestructible pop-up wall", difficulty: "medium" },
    { slot: "E", name: "Arc Rose", shortHint: "Wall-placed reusable flash", difficulty: "medium" },
    { slot: "X", name: "Steel Garden", shortHint: "Primary-weapon jam ult", difficulty: "hard" },
  ],
  veto: [
    { slot: "C", name: "Crosscut", shortHint: "Placeable teleport anchor", difficulty: "hard" },
    { slot: "Q", name: "Chokehold", shortHint: "Stealthed deafening trap", difficulty: "hard" },
    { slot: "E", name: "Interceptor", shortHint: "Destroys incoming enemy utility", difficulty: "hard" },
    { slot: "X", name: "Evolution", shortHint: "Stim, heal & debuff immunity ult", difficulty: "hard" },
  ],
};

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const AGENT_ABILITIES_DATA: readonly AgentAbilityEntry[] = Object.entries(
  RAW_ABILITIES,
).flatMap(([agentId, abilities]) =>
  abilities.map((ab) => ({
    id: `${agentId}:${ab.slot.toLowerCase()}:${slugify(ab.name)}`,
    agentId,
    slot: ab.slot,
    name: ab.name,
    shortHint: ab.shortHint,
    iconPath: `/abilities/${agentId}/${ab.slot.toLowerCase()}.webp`,
    difficulty: ab.difficulty ?? "medium",
  })),
);

export const ABILITY_BY_ID: ReadonlyMap<string, AgentAbilityEntry> = new Map(
  AGENT_ABILITIES_DATA.map((entry) => [entry.id, entry]),
);
