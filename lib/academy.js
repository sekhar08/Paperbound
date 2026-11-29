export const rooms = {
  court: {
    name: "The Moonlit Courtyard",
    short: "Courtyard",
    ambience: "Nightfall",
    spawn: [8, 12],
  },
  archive: {
    name: "The Whispering Archive",
    short: "Archive",
    ambience: "Candlelight",
    spawn: [4, 9],
  },
  spire: {
    name: "The Astral Observatory",
    short: "Observatory",
    ambience: "Starlight",
    spawn: [4, 9],
  },
};
export const folk = {
  elowen: { name: "Professor Elowen", role: "High Archivist" },
  bram: { name: "Master Bram", role: "Keeper of Instruments" },
  senna: { name: "Magister Senna", role: "Royal Astronomer" },
  mira: { name: "Mira Vale", role: "Fellow of the Lantern" },
  orin: { name: "Orin Bell", role: "Clockwork Fellow" },
  rhea: { name: "Rhea Voss", role: "Fellow of the Meridian" },
};
export const pages = [
  "The question",
  "The core idea",
  "The method",
  "The evidence",
  "The contribution",
];
export const directions = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
};
const resident = (id, x, y) => ({ id, x, y, name: folk[id].name, npc: true });
const prop = (id, name, x, y, icon) => ({ id, name, x, y, icon });
const objects = {
  court: [
    resident("elowen", 10, 10),
    prop("fountain", "Moonwell", 15, 11, "spark"),
    prop("archiveDoor", "Archive door", 2, 8, "door"),
    prop("spireDoor", "Spire gate", 29, 8, "door"),
  ],
  archive: [
    resident("bram", 18, 11),
    prop("idea", "Idea folio", 7, 10, "book"),
    prop("method", "Method folio", 24, 9, "book"),
    prop("bench", "Lens bench", 16, 11, "gear"),
    prop("courtDoor", "Courtyard door", 2, 8, "door"),
    prop("spireDoor", "Spire gate", 29, 8, "door"),
  ],
  spire: [
    resident("senna", 17, 10),
    prop("scope", "Star telescope", 22, 9, "star"),
    prop("loom", "Binding altar", 15, 11, "book"),
    prop("returnArchive", "Archive stair", 2, 8, "door"),
  ],
};
export const scholars = ["mira", "orin", "rhea"];
export const newRun = (paper) => ({
  paper,
  room: "court",
  pos: [8, 12],
  face: "front",
  items: [],
  leaves: [],
  charms: [],
  note: "",
  bound: false,
  met: [],
});
export function entities(g) {
  const spots = [
    ["court", 21, 12],
    ["archive", 11, 12],
    ["spire", 25, 12],
  ];
  return [
    ...objects[g.room],
    ...(g.paper.specialists || []).flatMap((s, i) =>
      spots[i]?.[0] === g.room
        ? [{ ...resident(scholars[i], spots[i][1], spots[i][2]), special: s }]
        : [],
    ),
  ];
}
export function objective(g) {
  if (g.bound)
    return [
      "Manuscript restored",
      "Explore the academy or summon another paper.",
      "loom",
    ];
  if (!g.items.includes("Lantern"))
    return [
      "A missing manuscript",
      "Speak with Professor Elowen in the courtyard.",
      "elowen",
    ];
  if (!g.leaves.includes(0))
    return [
      "Light the moonwell",
      "Cast your lantern’s light on the courtyard fountain.",
      "fountain",
    ];
  if (!g.items.includes("Lens frame"))
    return [
      "The keeper’s workshop",
      g.room === "archive"
        ? "Speak with Master Bram."
        : "Enter the west archive and find Master Bram.",
      g.room === "court" ? "archiveDoor" : "bram",
    ];
  if (!g.items.includes("Star lens")) {
    if (g.room === "court")
      return [
        "The divided folio",
        "Return to the west archive.",
        "archiveDoor",
      ];
    if (!g.leaves.includes(1) || !g.leaves.includes(2))
      return [
        "The divided folio",
        "Recover the idea and method at the archive’s two reading desks.",
        g.leaves.includes(1) ? "method" : "idea",
      ];
    return [
      "Mend the star lens",
      "Fit both fragments into the lens bench and align the light.",
      "bench",
    ];
  }
  if (!g.leaves.includes(3))
    return [
      "Read the stars",
      g.room === "spire"
        ? "Focus your star lens at the telescope."
        : "Take the east gate to the observatory.",
      g.room === "spire" ? "scope" : "spireDoor",
    ];
  if (!g.leaves.includes(4))
    return [
      "The astronomer’s margin",
      "Bring the evidence to Magister Senna.",
      g.room === "spire" ? "senna" : "spireDoor",
    ];
  return [
    "Bind the manuscript",
    "Inscribe the paper’s contribution and its limit at the binding altar.",
    g.room === "spire" ? "loom" : "spireDoor",
  ];
}
export function accessible(g, x, y) {
  if (x < 1 || x > 30 || y < 8 || y > 14) return false;
  if (
    g.room === "court" &&
    (((x <= 3 || x >= 28) && y === 9) ||
      ((x <= 5 || x >= 26) && y === 14) ||
      (x >= 14 && x <= 16 && y === 11))
  )
    return false;
  return !entities(g).some((e) => e.x === x && e.y === y);
}
export function route(g, goal, adjacent) {
  const key = (x, y) => y * 32 + x,
    queue = [g.pos],
    prev = new Map([[key(...g.pos), null]]);
  for (let i = 0; i < queue.length; i++) {
    const [x, y] = queue[i];
    if (Math.abs(x - goal[0]) + Math.abs(y - goal[1]) <= (adjacent ? 1 : 0)) {
      const result = [];
      let at = key(x, y);
      while (prev.get(at) !== null) {
        result.unshift([at % 32, Math.floor(at / 32)]);
        at = prev.get(at);
      }
      return result;
    }
    for (const [dx, dy] of Object.values(directions)) {
      const a = x + dx,
        b = y + dy,
        k = key(a, b);
      if (prev.has(k) || !accessible(g, a, b)) continue;
      queue.push([a, b]);
      prev.set(k, key(x, y));
    }
  }
  return null;
}
export const distance = (pos, e) =>
  Math.abs(pos[0] - e.x) + Math.abs(pos[1] - e.y);
export function facing(from, to) {
  if (to[0] !== from[0]) return to[0] > from[0] ? "right" : "left";
  return to[1] < from[1] ? "back" : "front";
}
export function rewards(g, { item, leaf, charm, met }) {
  const add = (arr, value) =>
    value == null || arr.includes(value) ? arr : [...arr, value];
  return {
    ...g,
    items: add(g.items, item),
    leaves: add(g.leaves, leaf),
    charms: add(g.charms, charm),
    met: add(g.met, met),
  };
}
