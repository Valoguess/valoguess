import type { MapCalloutEntry } from "./types";

interface RawCallout {
  name: string;
  zone: MapCalloutEntry["zone"];
  x: number;
  y: number;
  radius?: number;
  difficulty?: "easy" | "medium" | "hard";
}

interface MapDefinition {
  id: string;
  name: string;
  callouts: RawCallout[];
}

const MAPS: readonly MapDefinition[] = [
  {
    id: "ascent",
    name: "Ascent",
    callouts: [
      { name: "Dice", zone: "A Site", x: 0.72, y: 0.31, difficulty: "medium" },
      { name: "Generators", zone: "A Site", x: 0.74, y: 0.24, difficulty: "easy" },
      { name: "Heaven", zone: "A Site", x: 0.67, y: 0.19, difficulty: "easy" },
      { name: "Hell", zone: "A Site", x: 0.67, y: 0.25, difficulty: "medium" },
      { name: "Wine", zone: "A Site", x: 0.81, y: 0.33, difficulty: "medium" },
      { name: "Tree", zone: "A Site", x: 0.64, y: 0.36, difficulty: "easy" },
      { name: "Catwalk", zone: "Mid", x: 0.56, y: 0.43, difficulty: "easy" },
      { name: "Market", zone: "Mid", x: 0.44, y: 0.34, difficulty: "easy" },
      { name: "Pizza", zone: "Mid", x: 0.48, y: 0.41, difficulty: "hard" },
      { name: "Tiles", zone: "Mid", x: 0.45, y: 0.58, difficulty: "medium" },
      { name: "Boathouse", zone: "B Site", x: 0.24, y: 0.25, difficulty: "medium" },
      { name: "Logs", zone: "B Site", x: 0.32, y: 0.33, difficulty: "hard" },
    ],
  },
  {
    id: "bind",
    name: "Bind",
    callouts: [
      { name: "U-Hall (Lamps)", zone: "A Site", x: 0.69, y: 0.42, difficulty: "easy" },
      { name: "Triple Box", zone: "A Site", x: 0.74, y: 0.33, difficulty: "medium" },
      { name: "Truck", zone: "A Site", x: 0.77, y: 0.41, difficulty: "easy" },
      { name: "Showers", zone: "A Site", x: 0.82, y: 0.53, difficulty: "easy" },
      { name: "Heaven", zone: "A Site", x: 0.66, y: 0.25, difficulty: "easy" },
      { name: "Elbow", zone: "B Site", x: 0.23, y: 0.24, difficulty: "medium" },
      { name: "Hookah", zone: "B Site", x: 0.34, y: 0.45, difficulty: "easy" },
      { name: "Garden", zone: "B Site", x: 0.25, y: 0.48, difficulty: "medium" },
      { name: "Tube", zone: "B Site", x: 0.29, y: 0.35, difficulty: "medium" },
      { name: "Octagon", zone: "B Site", x: 0.19, y: 0.56, difficulty: "hard" },
      { name: "Fountain", zone: "Attack", x: 0.38, y: 0.66, difficulty: "hard" },
    ],
  },
  {
    id: "haven",
    name: "Haven",
    callouts: [
      { name: "Heaven", zone: "A Site", x: 0.77, y: 0.23, difficulty: "easy" },
      { name: "Hell", zone: "A Site", x: 0.77, y: 0.28, difficulty: "medium" },
      { name: "Sewers", zone: "A Site", x: 0.71, y: 0.52, difficulty: "medium" },
      { name: "A Short", zone: "A Site", x: 0.71, y: 0.41, difficulty: "easy" },
      { name: "A Long", zone: "A Site", x: 0.84, y: 0.49, difficulty: "easy" },
      { name: "Gong", zone: "B Site", x: 0.51, y: 0.44, difficulty: "hard" },
      { name: "Mid Window", zone: "Mid", x: 0.49, y: 0.57, difficulty: "easy" },
      { name: "Garage", zone: "Mid", x: 0.35, y: 0.44, difficulty: "easy" },
      { name: "Logs", zone: "C Site", x: 0.21, y: 0.39, difficulty: "medium" },
      { name: "Back Plat", zone: "C Site", x: 0.24, y: 0.26, difficulty: "medium" },
      { name: "C Long", zone: "C Site", x: 0.18, y: 0.58, difficulty: "easy" },
    ],
  },
  {
    id: "split",
    name: "Split",
    callouts: [
      { name: "Ramps", zone: "A Site", x: 0.68, y: 0.44, difficulty: "easy" },
      { name: "Elbow", zone: "A Site", x: 0.78, y: 0.33, difficulty: "medium" },
      { name: "Screens", zone: "A Site", x: 0.71, y: 0.27, difficulty: "easy" },
      { name: "Heaven", zone: "A Site", x: 0.64, y: 0.34, difficulty: "easy" },
      { name: "Rafters", zone: "A Site", x: 0.69, y: 0.22, difficulty: "hard" },
      { name: "Mail", zone: "Mid", x: 0.46, y: 0.41, difficulty: "easy" },
      { name: "Vents", zone: "Mid", x: 0.54, y: 0.47, difficulty: "easy" },
      { name: "Ropes", zone: "Mid", x: 0.56, y: 0.52, difficulty: "medium" },
      { name: "Sewers", zone: "Mid", x: 0.42, y: 0.59, difficulty: "medium" },
      { name: "B Heaven", zone: "B Site", x: 0.31, y: 0.31, difficulty: "easy" },
      { name: "Alley", zone: "B Site", x: 0.22, y: 0.24, difficulty: "hard" },
    ],
  },
  {
    id: "icebox",
    name: "Icebox",
    callouts: [
      { name: "Belt", zone: "A Site", x: 0.76, y: 0.47, difficulty: "easy" },
      { name: "Pipes", zone: "A Site", x: 0.73, y: 0.51, difficulty: "medium" },
      { name: "Rafters", zone: "A Site", x: 0.68, y: 0.29, difficulty: "easy" },
      { name: "Screens", zone: "A Site", x: 0.64, y: 0.24, difficulty: "medium" },
      { name: "410", zone: "A Site", x: 0.74, y: 0.31, difficulty: "hard" },
      { name: "Boiler", zone: "Mid", x: 0.51, y: 0.44, difficulty: "easy" },
      { name: "Tube", zone: "Mid", x: 0.47, y: 0.53, difficulty: "easy" },
      { name: "Kitchen", zone: "Mid", x: 0.39, y: 0.37, difficulty: "easy" },
      { name: "Yellow", zone: "B Site", x: 0.25, y: 0.42, difficulty: "easy" },
      { name: "Snowman", zone: "B Site", x: 0.21, y: 0.26, difficulty: "medium" },
      { name: "Green", zone: "B Site", x: 0.31, y: 0.59, difficulty: "medium" },
    ],
  },
  {
    id: "breeze",
    name: "Breeze",
    callouts: [
      { name: "Pyramids", zone: "A Site", x: 0.72, y: 0.33, difficulty: "easy" },
      { name: "Bridge", zone: "A Site", x: 0.68, y: 0.22, difficulty: "medium" },
      { name: "Cave", zone: "A Site", x: 0.81, y: 0.51, difficulty: "easy" },
      { name: "Switch", zone: "A Site", x: 0.62, y: 0.37, difficulty: "medium" },
      { name: "Wood Doors", zone: "Mid", x: 0.58, y: 0.41, difficulty: "easy" },
      { name: "Nest", zone: "Mid", x: 0.49, y: 0.32, difficulty: "easy" },
      { name: "Pillar", zone: "Mid", x: 0.51, y: 0.53, difficulty: "medium" },
      { name: "Cannon", zone: "Mid", x: 0.46, y: 0.64, difficulty: "hard" },
      { name: "Elbow", zone: "B Site", x: 0.31, y: 0.49, difficulty: "medium" },
      { name: "Tunnel", zone: "B Site", x: 0.38, y: 0.36, difficulty: "hard" },
      { name: "Back Wall", zone: "B Site", x: 0.21, y: 0.27, difficulty: "medium" },
    ],
  },
  {
    id: "fracture",
    name: "Fracture",
    callouts: [
      { name: "Dish", zone: "A Site", x: 0.79, y: 0.27, difficulty: "easy" },
      { name: "Drop", zone: "A Site", x: 0.72, y: 0.29, difficulty: "easy" },
      { name: "Sands", zone: "A Site", x: 0.71, y: 0.45, difficulty: "medium" },
      { name: "Rope", zone: "A Site", x: 0.64, y: 0.39, difficulty: "medium" },
      { name: "Arcade", zone: "B Site", x: 0.24, y: 0.26, difficulty: "easy" },
      { name: "Canteen", zone: "B Site", x: 0.35, y: 0.34, difficulty: "medium" },
      { name: "Tree", zone: "B Site", x: 0.27, y: 0.48, difficulty: "easy" },
      { name: "Bench", zone: "B Site", x: 0.19, y: 0.41, difficulty: "hard" },
      { name: "Generator", zone: "B Site", x: 0.31, y: 0.39, difficulty: "medium" },
      { name: "Tower", zone: "B Site", x: 0.28, y: 0.29, difficulty: "hard" },
      { name: "Bridge", zone: "Attack", x: 0.49, y: 0.72, difficulty: "easy" },
    ],
  },
  {
    id: "pearl",
    name: "Pearl",
    callouts: [
      { name: "Dugout", zone: "A Site", x: 0.73, y: 0.28, difficulty: "easy" },
      { name: "Flowers", zone: "A Site", x: 0.71, y: 0.37, difficulty: "medium" },
      { name: "Secret", zone: "A Site", x: 0.61, y: 0.24, difficulty: "medium" },
      { name: "Art", zone: "Mid", x: 0.56, y: 0.42, difficulty: "easy" },
      { name: "Doors", zone: "Mid", x: 0.45, y: 0.38, difficulty: "easy" },
      { name: "Shops", zone: "Mid", x: 0.49, y: 0.64, difficulty: "medium" },
      { name: "Connector", zone: "Mid", x: 0.41, y: 0.47, difficulty: "medium" },
      { name: "Screen", zone: "B Site", x: 0.24, y: 0.32, difficulty: "easy" },
      { name: "Hall", zone: "B Site", x: 0.29, y: 0.21, difficulty: "medium" },
      { name: "B Long", zone: "B Site", x: 0.22, y: 0.57, difficulty: "easy" },
      { name: "Tower", zone: "B Site", x: 0.33, y: 0.29, difficulty: "hard" },
    ],
  },
  {
    id: "lotus",
    name: "Lotus",
    callouts: [
      { name: "Rubble", zone: "A Site", x: 0.78, y: 0.51, difficulty: "easy" },
      { name: "Tree", zone: "A Site", x: 0.66, y: 0.44, difficulty: "easy" },
      { name: "Stairs", zone: "A Site", x: 0.71, y: 0.37, difficulty: "medium" },
      { name: "Drop", zone: "A Site", x: 0.79, y: 0.31, difficulty: "medium" },
      { name: "Rotating Door", zone: "A Site", x: 0.62, y: 0.46, difficulty: "easy" },
      { name: "Upper", zone: "B Site", x: 0.49, y: 0.34, difficulty: "medium" },
      { name: "Pillar", zone: "B Site", x: 0.47, y: 0.45, difficulty: "medium" },
      { name: "Waterfall", zone: "C Site", x: 0.32, y: 0.25, difficulty: "easy" },
      { name: "Mound", zone: "C Site", x: 0.22, y: 0.47, difficulty: "easy" },
      { name: "Gravel", zone: "C Site", x: 0.26, y: 0.33, difficulty: "hard" },
      { name: "Bend", zone: "C Site", x: 0.34, y: 0.39, difficulty: "hard" },
    ],
  },
  {
    id: "sunset",
    name: "Sunset",
    callouts: [
      { name: "Elbow", zone: "A Site", x: 0.78, y: 0.41, difficulty: "easy" },
      { name: "Alley", zone: "A Site", x: 0.71, y: 0.26, difficulty: "medium" },
      { name: "Tiles", zone: "Mid", x: 0.53, y: 0.49, difficulty: "easy" },
      { name: "Market", zone: "Mid", x: 0.38, y: 0.39, difficulty: "easy" },
      { name: "Top Mid", zone: "Mid", x: 0.49, y: 0.33, difficulty: "medium" },
      { name: "Courtyard", zone: "Mid", x: 0.48, y: 0.58, difficulty: "medium" },
      { name: "Boba", zone: "B Site", x: 0.27, y: 0.27, difficulty: "easy" },
      { name: "B Main", zone: "B Site", x: 0.21, y: 0.53, difficulty: "easy" },
      { name: "Pillar", zone: "B Site", x: 0.24, y: 0.39, difficulty: "medium" },
      { name: "Stairs", zone: "B Site", x: 0.31, y: 0.46, difficulty: "hard" },
    ],
  },
  {
    id: "abyss",
    name: "Abyss",
    callouts: [
      { name: "Bridge", zone: "A Site", x: 0.73, y: 0.28, difficulty: "easy" },
      { name: "Heaven", zone: "A Site", x: 0.69, y: 0.21, difficulty: "easy" },
      { name: "Security", zone: "A Site", x: 0.61, y: 0.35, difficulty: "medium" },
      { name: "Vent", zone: "A Site", x: 0.79, y: 0.37, difficulty: "hard" },
      { name: "Library", zone: "Mid", x: 0.52, y: 0.46, difficulty: "easy" },
      { name: "Catwalk", zone: "Mid", x: 0.46, y: 0.39, difficulty: "medium" },
      { name: "Top Mid", zone: "Mid", x: 0.48, y: 0.29, difficulty: "medium" },
      { name: "Danger", zone: "B Site", x: 0.21, y: 0.31, difficulty: "easy" },
      { name: "Nest", zone: "B Site", x: 0.28, y: 0.38, difficulty: "medium" },
      { name: "Tower", zone: "B Site", x: 0.34, y: 0.27, difficulty: "hard" },
    ],
  },
  {
    id: "corrode",
    name: "Corrode",
    callouts: [
      { name: "A Main", zone: "A Site", x: 0.77, y: 0.48, difficulty: "easy" },
      { name: "Stacks", zone: "A Site", x: 0.73, y: 0.32, difficulty: "medium" },
      { name: "Elbow", zone: "A Site", x: 0.66, y: 0.27, difficulty: "medium" },
      { name: "Crane", zone: "A Site", x: 0.79, y: 0.26, difficulty: "hard" },
      { name: "Turbine", zone: "Mid", x: 0.51, y: 0.44, difficulty: "easy" },
      { name: "Walkway", zone: "Mid", x: 0.47, y: 0.34, difficulty: "medium" },
      { name: "Silo", zone: "Mid", x: 0.53, y: 0.56, difficulty: "hard" },
      { name: "B Main", zone: "B Site", x: 0.23, y: 0.49, difficulty: "easy" },
      { name: "Pipes", zone: "B Site", x: 0.27, y: 0.34, difficulty: "medium" },
      { name: "Bridge", zone: "B Site", x: 0.33, y: 0.26, difficulty: "hard" },
    ],
  },
];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const MAP_CALLOUTS_DATA: readonly MapCalloutEntry[] = MAPS.flatMap(
  (map) =>
    map.callouts.map((c) => ({
      id: `${map.id}:${slugify(c.name)}`,
      mapId: map.id,
      mapName: map.name,
      name: c.name,
      zone: c.zone,
      x: c.x,
      y: c.y,
      radius: c.radius ?? 0.085,
      difficulty: c.difficulty ?? "medium",
      minimapPath: `/maps/minimap/${map.id}.webp`,
    })),
);

export const MAP_CALLOUT_BY_ID: ReadonlyMap<string, MapCalloutEntry> = new Map(
  MAP_CALLOUTS_DATA.map((entry) => [entry.id, entry]),
);

export const MAP_CALLOUTS_BY_MAP: ReadonlyMap<string, MapCalloutEntry[]> =
  MAPS.reduce((acc, map) => {
    acc.set(
      map.id,
      MAP_CALLOUTS_DATA.filter((entry) => entry.mapId === map.id),
    );
    return acc;
  }, new Map<string, MapCalloutEntry[]>());
