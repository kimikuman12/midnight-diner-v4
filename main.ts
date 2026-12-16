// MIDNIGHT DINER v4 — spot what the dark swapped in the same diner car before dawn:
// 12 cars, 96 dishes, 48 passengers, 12 ranks. Night-train spot-the-difference.
// Default run: copies game/ + screenshots/ to the output dir and writes dossier.json
// there via the kit vendor. --check verifies every claimed count from the data tables.
import { buildDossier } from "./vendor/makefun-game.ts";
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const TITLE =
  "MIDNIGHT DINER v4 — spot what the dark swapped in the same diner car before dawn: 12 cars, 96 dishes, 48 passengers, 12 ranks";

type Car = { name: string; theme: string; wall: string; trim: string; secs: number };
export const CARS: Car[] = [
  { name: "SOUP SLEEPER", theme: "tomato soup & toast", wall: "#fff3d6", trim: "#e23b3b", secs: 150 },
  { name: "RAMEN RUNNER", theme: "midnight noodles", wall: "#ffe9c9", trim: "#f28c28", secs: 145 },
  { name: "PANCAKE PARLOR", theme: "stacks & syrup", wall: "#fff0e0", trim: "#d94f8e", secs: 140 },
  { name: "CURRY COACH", theme: "spice-route curries", wall: "#ffedc2", trim: "#e07b1f", secs: 140 },
  { name: "DUMPLING DEPOT", theme: "steam baskets", wall: "#eaffea", trim: "#2e9e5b", secs: 135 },
  { name: "PIZZA PLATFORM", theme: "wood-fired slices", wall: "#ffe3d3", trim: "#c93a2e", secs: 135 },
  { name: "SUSHI SIDING", theme: "raw-bar rolls", wall: "#e3f4ff", trim: "#2477b3", secs: 130 },
  { name: "TACO TERMINAL", theme: "salsa & lime", wall: "#fff6c9", trim: "#3aa655", secs: 130 },
  { name: "WAFFLE WAGON", theme: "berries & cream", wall: "#ffeaf4", trim: "#b04fa0", secs: 125 },
  { name: "STEW STATION", theme: "slow pots", wall: "#f3e8d8", trim: "#8a5a2b", secs: 125 },
  { name: "SALAD SIDECAR", theme: "garden bowls", wall: "#eaffdf", trim: "#5da33a", secs: 120 },
  { name: "DAWN DESSERT", theme: "cakes before sunrise", wall: "#fff1f7", trim: "#e2547a", secs: 115 },
];

// 24 bases x 4 services = 96 distinct dishes, 8 served per car.
const DISH_BASE = [
  "tomato soup", "miso ramen", "buttermilk stack", "green curry", "pork dumplings",
  "margherita slice", "salmon rolls", "lime tacos", "berry waffles", "beef stew",
  "garden salad", "chocolate cake", "corn chowder", "spicy noodles", "blueberry pancakes",
  "massaman curry", "shrimp wontons", "pepperoni slice", "tuna nigiri", "bean burritos",
  "honey waffles", "mushroom stew", "caesar salad", "lemon tart",
];
const DISH_STYLE = ["chef's", "smoked", "garden", "midnight"];
export const DISHES: string[] = DISH_STYLE.flatMap((s) => DISH_BASE.map((b) => `${s} ${b}`));

const PASSENGER_NAMES = [
  "Ada", "Bram", "Cleo", "Dario", "Esme", "Felix", "Greta", "Hugo",
  "Ines", "Jonas", "Kira", "Lars", "Mina", "Nils", "Opal", "Piotr",
  "Quinn", "Rosa", "Sven", "Tara", "Umar", "Vera", "Walt", "Xenia",
  "Yusuf", "Zola", "Amos", "Bina", "Cato", "Delia", "Emil", "Faye",
  "Goran", "Hana", "Ivor", "Juno", "Kofi", "Lena", "Milo", "Nadia",
  "Otto", "Priya", "Rune", "Sana", "Teo", "Uma", "Vito", "Wren",
];
const HATS = ["cap", "bow", "chef hat", "top hat", "conductor cap", "beret"];
export type Passenger = { name: string; hat: string; car: number; seat: number };
export const PASSENGERS: Passenger[] = PASSENGER_NAMES.map((name, i) => ({
  name, hat: HATS[i % HATS.length]!, car: Math.floor(i / 4), seat: i % 4,
}));

export const RANKS = [
  "Dishwasher", "Busser", "Counter Hand", "Soup Taster", "Night Waiter", "Car Host",
  "Swap Spotter", "Menu Keeper", "Dawn Detective", "Chief Taster", "Train Captain", "Diner Legend",
];

// The 9 things the dark can swap in any car; each swap mutates one visible entity.
export const SWAP_KINDS = [
  "dish changed", "hat changed", "jar colour", "picture swapped", "clock hands",
  "lamp shade", "plant missing", "luggage stripes", "menu price",
] as const;
export const SWAPS_PER_CAR = 9;

export function counts() {
  return {
    cars: CARS.length,
    dishes: DISHES.length,
    distinctDishes: new Set(DISHES).size,
    passengers: PASSENGERS.length,
    distinctPassengers: new Set(PASSENGERS.map((p) => p.name)).size,
    ranks: RANKS.length,
    swapsPerCar: SWAPS_PER_CAR,
    swapKinds: SWAP_KINDS.length,
    dishesPerCar: DISHES.length / CARS.length,
    passengersPerCar: PASSENGERS.length / CARS.length,
    totalSwaps: SWAPS_PER_CAR * CARS.length, // 108 swaps across the whole train
  };
}

function check(): void {
  const c = counts();
  const want = { cars: 12, dishes: 96, distinctDishes: 96, passengers: 48, distinctPassengers: 48, ranks: 12, swapsPerCar: 9, swapKinds: 9, totalSwaps: 108 };
  for (const [k, v] of Object.entries(want)) {
    if ((c as Record<string, number>)[k] !== v) throw new Error(`count ${k}: got ${(c as Record<string, number>)[k]}, want ${v}`);
  }
  console.log("MIDNIGHT DINER v4 counts OK", JSON.stringify(c));
}

function emitDossier(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  try {
    mkdirSync(out, { recursive: true });
    cpSync(join(here, "game"), join(out, "game"), { recursive: true });
    cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
    const dossier = buildDossier(out, {
      text_max_bytes: 163840,
      screenshots: { max: 4, max_bytes: 262144 },
      game_max_files: 993,
      game_max_bytes: 50331648,
    });
    writeFileSync(join(out, "dossier.json"), dossier);
    console.log(`dossier.json written to ${out} (${dossier.length} bytes), screenshots copied`);
  } catch (err) {
    console.error("dossier emit failed (best-effort):", (err as Error).message);
  }
}

if (process.argv.includes("--check")) check();
else { check(); emitDossier(); }
