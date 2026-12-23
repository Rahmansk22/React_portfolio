export const DISTRICTS = [
  // EAST ISLAND (Vice City Beach)
  { id: "beach", name: "Ocean Beach", subtitle: "Ocean Drive & Hotels", x: 62, z: 48, color: "#ff2e93", hex: 0xff2e93 },
  { id: "hospital", name: "Ocean View Hospital", subtitle: "Medical Center", x: 52, z: 28, color: "#ef4444", hex: 0xef4444 },
  { id: "police", name: "Washington Police HQ", subtitle: "VCPD Station", x: 52, z: 6, color: "#3b82f6", hex: 0x3b82f6 },
  { id: "entertainment", name: "Malibu Club Strip", subtitle: "Washington Beach", x: 62, z: -16, color: "#c084fc", hex: 0xc084fc },
  { id: "mall", name: "North Point Mall", subtitle: "Vice Point Shopping", x: 62, z: -55, color: "#ec4899", hex: 0xec4899 },

  // CENTRAL BAY ISLANDS
  { id: "starfish", name: "Starfish Island", subtitle: "Central Mansion Hub", x: 10, z: 0, color: "#fbbf24", hex: 0xfbbf24 },
  { id: "prawn", name: "Prawn Island", subtitle: "North Film Studios", x: 10, z: -55, color: "#38bdf8", hex: 0x38bdf8 },
  { id: "suburbs", name: "Leaf Links", subtitle: "Golf & Palm Island", x: 28, z: -26, color: "#4ade80", hex: 0x4ade80 },

  // WEST ISLAND (Mainland Vice City)
  { id: "downtown", name: "Downtown", subtitle: "DEVX Skyscraper District", x: -55, z: -62, color: "#00f0ff", hex: 0x00f0ff },
  { id: "railway", name: "Central Rail & Bus", subtitle: "Mainland Transit Hub", x: -35, z: -32, color: "#22c55e", hex: 0x22c55e },
  { id: "residential", name: "Little Havana", subtitle: "Residential & Cafes", x: -55, z: -12, color: "#fb7185", hex: 0xfb7185 },
  { id: "market", name: "Little Haiti", subtitle: "Commercial Bazaar", x: -55, z: 22, color: "#eab308", hex: 0xeab308 },
  { id: "industrial", name: "Industrial Docks", subtitle: "Warehouses & Steel", x: -35, z: 46, color: "#f97316", hex: 0xf97316 },
  { id: "harbour", name: "Viceport Harbour", subtitle: "Cargo Port & Ships", x: -35, z: 74, color: "#14b8a6", hex: 0x14b8a6 },
  { id: "airport", name: "Escobar Airport", subtitle: "Runway & Terminal", x: -82, z: 62, color: "#a855f7", hex: 0xa855f7 },
];

export const INTERACTIVE_BUILDINGS = [
  { id: "b-hotel", name: "Ocean View Hotel", kind: "hotel", x: 64.5, z: 42, color: "#ff2e93", npcLine: "Reception: Welcome to Ocean View Hotel! Your Vice City suite is ready.", heals: true },
  { id: "b-hospital", name: "Ocean Beach Hospital", kind: "hospital", x: 46, z: 28, color: "#ef4444", npcLine: "Doctor: Health restored to 100%! Stay safe on Ocean Drive.", heals: true },
  { id: "b-club", name: "Malibu Neon Club", kind: "club", x: 64.5, z: -16, color: "#c084fc", npcLine: "DJ: Synthwave beats all night! Dragon GPT visuals are live on stage." },
  { id: "b-mall", name: "North Point Mall", kind: "mall", x: 64, z: -55, color: "#ec4899", npcLine: "Shopkeeper: Fresh Vice City jackets and cyber gear on sale today!" },
  { id: "b-apt", name: "Starfish Mansion", kind: "apartment", x: 10, z: -1.5, color: "#fbbf24", npcLine: "Welcome to Starfish Island, Rahman! Your laptop & resume are ready." },
  { id: "b-office", name: "DEVX Downtown Tower", kind: "office", x: -55, z: -70, color: "#00f0ff", npcLine: "Lead Dev: All AI & Full-Stack microservices are deployed cleanly!" },
  { id: "b-restaurant", name: "Little Havana Cafe", kind: "restaurant", x: -61.5, z: -12, color: "#f97316", npcLine: "Chef: Fresh espresso and Vice City specials served hot! (+Health)", heals: true },
  { id: "b-shop", name: "Little Haiti Bazaar", kind: "shop", x: -61.5, z: 22, color: "#eab308", npcLine: "Vendor: Aura Cart gadgets and neon rims stocked fresh!" },
  { id: "b-garage", name: "Sunshine Autos Garage", kind: "garage", x: -61.5, z: 44, color: "#38bdf8", npcLine: "Mechanic: Nitro & custom tuning ready for any ride you bring in!" },
  { id: "b-house", name: "Palm Beach Villa", kind: "house", x: 46, z: -38, color: "#4ade80", npcLine: "Caretaker: Quiet palm villa overlooking Leaf Links Bay." },
];

export const MISSION_TYPES = {
  STORY: "story",
  TAXI: "taxi",
  DELIVERY: "delivery",
  RACING: "racing",
  EXPLORATION: "exploration",
};

export const MISSIONS = [
  {
    id: "m1",
    type: MISSION_TYPES.STORY,
    title: "01 · Ocean Beach Check-In",
    desc: "Cruise north up Ocean Beach Blvd to Malibu Club Strip.",
    targetX: 62,
    targetZ: -16,
    reward: 500,
    requireVehicle: null,
  },
  {
    id: "m2",
    type: MISSION_TYPES.TAXI,
    title: "02 · Starfish Island Taxi",
    desc: "Cross the Starfish Bridge from Ocean Beach to Starfish Island, then to Downtown!",
    pickupX: 10,
    pickupZ: 0,
    dropoffX: -55,
    dropoffZ: -62,
    targetX: 10,
    targetZ: 0,
    passengerName: "VIP Guest",
    reward: 900,
    requireVehicle: null,
  },
  {
    id: "m3",
    type: MISSION_TYPES.DELIVERY,
    title: "03 · Viceport Cargo Run",
    desc: "Pick up cargo at Industrial Docks and deliver to Viceport Harbour.",
    pickupX: -35,
    pickupZ: 46,
    dropoffX: -35,
    dropoffZ: 74,
    targetX: -35,
    targetZ: 46,
    cargoName: "Server Racks",
    reward: 1100,
    requireVehicle: null,
  },
  {
    id: "m4",
    type: MISSION_TYPES.RACING,
    title: "04 · Escobar Runway Sprint",
    desc: "Hit all 3 Vice City highway checkpoints to Escobar Airport in 55s!",
    checkpoints: [
      { x: -55, z: 22, label: "Little Haiti Checkpoint" },
      { x: -55, z: 50, label: "Sunshine Autos Turn" },
      { x: -82, z: 62, label: "Escobar Airport Runway" },
    ],
    targetX: -55,
    targetZ: 22,
    timeLimit: 55,
    reward: 1500,
    requireVehicle: null,
  },
  {
    id: "m5",
    type: MISSION_TYPES.EXPLORATION,
    title: "05 · North Point Mall Finale",
    desc: "Cross Prawn Island Bridge back to North Point Mall on East Island!",
    waypoints: [
      { x: 10, z: -55, label: "Prawn Island Bridge" },
      { x: 62, z: -55, label: "North Point Mall" },
    ],
    targetX: 10,
    targetZ: -55,
    reward: 2000,
    requireVehicle: null,
  },
];

export const BRIDGES = [
  { id: "br-starfish", name: "Starfish Island Bridge", x: 10, z: 0, length: 68, width: 10, axis: "x", deckY: 1.0, color: "#ff2e93" },
  { id: "br-prawn", name: "Prawn Island North Bridge", x: 10, z: -55, length: 68, width: 10, axis: "x", deckY: 1.0, color: "#00f0ff" },
  { id: "br-south", name: "Viceport Causeway", x: 10, z: 55, length: 68, width: 10, axis: "x", deckY: 1.0, color: "#fbbf24" },
];

export const STREET_SIGNS = [
  { id: "s1", text: "OCEAN BEACH", subtext: "EAST ISLAND", x: 62, z: 24, rotationY: 0, color: "#ff2e93" },
  { id: "s2", text: "STARFISH BRIDGE", subtext: "TO MAINLAND", x: 40, z: 0, rotationY: Math.PI / 2, color: "#fbbf24" },
  { id: "s3", text: "DOWNTOWN", subtext: "DEVX TOWERS", x: -48, z: -52, rotationY: 0, color: "#00f0ff" },
  { id: "s4", text: "ESCOBAR INTL", subtext: "AIRPORT ->", x: -65, z: 52, rotationY: 0, color: "#a855f7" },
];

export const ORB_COORDS = [
  [62, 22],
  [62, -32],
  [10, 0],
  [10, -55],
  [-35, -32],
  [-55, -40],
  [-55, 8],
  [-35, 62],
  [-82, 48],
  [28, -26],
];

export const VEHICLE_TEMPLATES = [
  { kind: "car", name: "VICE INFERNUS", primary: 0xf15b4b, accent: 0xffd38a, maxSpeed: 29, accel: 35 },
  { kind: "taxi", name: "VICE CAB TAXI", primary: 0xfacc15, accent: 0x18181b, maxSpeed: 23, accel: 26 },
  { kind: "motorcycle", name: "PCJ-600 BIKE", primary: 0xff2e93, accent: 0x00f0ff, maxSpeed: 33, accel: 38 },
  { kind: "scooter", name: "FAGGIO SCOOTER", primary: 0x38bdf8, accent: 0xf8fafc, maxSpeed: 20, accel: 25 },
  { kind: "bus", name: "COACH BUS", primary: 0x0ea5e9, accent: 0xfacc15, maxSpeed: 17, accel: 18 },
  { kind: "truck", name: "VICEPORT TRUCK", primary: 0xf97316, accent: 0x334155, maxSpeed: 18, accel: 19 },
  { kind: "police", name: "VCPD CRUISER", primary: 0x1e293b, accent: 0x3b82f6, maxSpeed: 30, accel: 35 },
  { kind: "bmw", name: "BMW M4 · RAHMAN EDITION", primary: 0x2e8fff, accent: 0x9ad5ff, maxSpeed: 31, accel: 34 },
];
