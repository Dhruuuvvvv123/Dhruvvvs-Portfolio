/**
 * DESIGN & ANIMATION PORTFOLIO PROJECTS
 * ---------------------------------------------------------------------------
 * HOW TO UPLOAD YOUR OWN IMAGES:
 * 1. Create an "assets" folder next to index.html (e.g. assets/kinetic/01.jpg).
 * 2. Replace any `null` inside `images: [...]` with your file path:
 *      images: [
 *        "./assets/kinetic/01.jpg",
 *        "./assets/kinetic/02.jpg",
 *        "./assets/kinetic/03.jpg"
 *      ]
 * 3. Any slot left as `null` automatically renders a styled placeholder artwork
 *    so the 3D universe, Index grid, and Detail gallery always look complete.
 */
export const PROJECTS = [
  {
    id: "kinetic-identity",
    title: "METEOROID DISCOVERY",

    category: "3D ENVIRONMENT & SCI-FI",

    year: "2025",

    description:
      "A SCI-FI SCENE DEPICTING ROBOTS AND CUSTOM-MODELLED DRONES INVESTIGATING A METEOROID CRASH SITE ON EARTH, ENHANCED WITH ATMOSPHERIC COLOR GRADING.",

    extraInfo:
      "ROLE: 3D MODELING & ENVIRONMENT ART • TOOLS: BLENDER / PHOTOSHOP",
    palettes: [
      ["#1a0d08", "#a8441c", "#f3a847"],
      ["#0a1524", "#234a78", "#6ec1e4"],
      ["#190c1e", "#6d245d", "#d87a90"]
    ],
    images: [
      "./assets/METEOROID DISCOVERY 1.png", // Replace with "./assets/monolith/01.jpg"
      "./assets/METEOROID DISCOVERY 2.png", // Replace with "./assets/monolith/02.jpg"
      "./assets/METEOROID DISCOVERY 3.png"  // Replace with "./assets/monolith/03.jpg"
    ]
  },
  {
    id: "neon-monolith",
    title: "THE SOLDIER'S OATH",

    category: "CONCEPT ART & ILLUSTRATION",

    year: "2026",

    description:
      "AN ARTWORK EXPLORING THE DUALITY OF A SOLDIER'S BLADE—BOTH PROTECTOR AND PERIL—AND THE DEEP REVERENCE BOUND TO HIS DUTY TO DEFEND THE KINGDOM.",

    extraInfo:
      "ROLE: CONCEPT ARTIST & ILLUSTRATOR • THEME: HONOR & DUTY",
    palettes: [
      ["#070b12", "#1b2e46", "#64829c"],
      ["#0f0b09", "#3c261d", "#b5693c"],
      ["#050a0c", "#14353d", "#4c8b8d"]
    ],
    images: [
      "./assets/THE SOLDIER'S OATH 1.png", // Replace with "./assets/monolith/01.jpg"
      "./assets/THE SOLDIER'S OATH 2.png", // Replace with "./assets/monolith/02.jpg"
      "./assets/THE SOLDIER'S OATH 3.png"  // Replace with "./assets/monolith/03.jpg"
    ]
  },
  {
    id: "abyssal-bloom",
    title: "GLIMMER IN THE DARK",

    category: "CONCEPT ART & ILLUSTRATION",

    year: "2026",

    description:
      "AN ARTWORK CAPTURING THE QUIET RESILIENCE OF A WOMAN FACING OVERWHELMING DESPAIR, GUIDED FORWARD BY A SINGLE, ENDURING SPARK OF HOPE.",

    extraInfo:
      "ROLE: CONCEPT ARTIST & ILLUSTRATOR • THEME: RESILIENCE & HOPE",
    palettes: [
      ["#04131d", "#0e4466", "#5ea4c4"],
      ["#071824", "#1b5869", "#8fd0d9"],
      ["#050e17", "#18334d", "#497396"]
    ],
    images: [
      "./assets/GLIMMER IN THE DARK 1.png", // Replace with "./assets/monolith/01.jpg"
      "./assets/GLIMMER IN THE DARK 2.png", // Replace with "./assets/monolith/02.jpg"
      "./assets/GLIMMER IN THE DARK 3.png"  // Replace with "./assets/monolith/03.jpg"
    ]
  },
  {
    id: "glass-lullaby",
    title: "SILENT GAMBIT",

    category: "CONCEPT ART & ILLUSTRATION",

    year: "2026",

    description:
      "AN EXPLORATION OF RIVALRY AND INTELLECTUAL TENSION, USING CHESS AS A METAPHOR FOR POWER, STRATEGY, AND THE QUIET DRAMA BEHIND EVERY CALCULATED MOVE.",

    extraInfo:
      "ROLE: CONCEPT ARTIST & ILLUSTRATOR • THEME: STRATEGY & RIVALRY",
    palettes: [
      ["#1a1410", "#69543e", "#c9b38c"],
      ["#160b0f", "#5e2934", "#bf7a82"],
      ["#101513", "#385249", "#92b0a3"]
    ],
    images: [
      "./assets/SILENT GAMBIT 1.png", // Replace with "./assets/monolith/01.jpg"
      "./assets/SILENT GAMBIT 2.png", // Replace with "./assets/monolith/02.jpg"
      "./assets/SILENT GAMBIT 3.png"  // Replace with "./assets/monolith/03.jpg"
    ]
  },
  {
    id: "overgrown-outpost",
    title: "SUNLIT SANCTUARY",
    category: "ENVIRONMENT CONCEPT ART",
    year: "2026",
    description:
      "IN THE FORGOTTEN RUINS OF A HIGHLAND WATCHTOWER, A WANDERING SCHOLAR'S LIT LANTERN AND UNROLLED MAPS HINT AT AN UNFINISHED EXPEDITION INTO THE VALLEY BELOW.",
    extraInfo:
      "ROLE: ENVIRONMENT & CONCEPT ARTIST • TOOLS: PROCREATE",
    palettes: [
      ["#2d241e", "#6b4c35", "#e8a856"],
      ["#2c3825", "#5a7247", "#9fb868"],
      ["#5e7a94", "#8eb2ce", "#dbe8f0"]
    ],
    images: [
      "./assets/SUNLIT SANCTUARY 1.png"
    ]
  },

  {
    id: "midnight-chassis-34",
    title: "AFTER HOURS: CHASSIS 34",
    category: "AUTOMOTIVE 3D RENDER & VISUALIZATION",
    year: "2026",
    description:
      "LONG AFTER THE STUDIO CREW PACKS UP, CHASSIS #34 SITS UNDER HARSH OVERHEAD RIGS AND HAZY VOLUMETRIC LIGHT, A WIDEBODY TRACK MACHINE WAITING FOR ITS FIRST RUN AT DAWN.",
    extraInfo:
      "ROLE: 3D ARTIST & LIGHTING DESIGNER • TOOLS: BLENDER / OCTANE",
    palettes: [
      ["#141517", "#3d4043", "#7d8084"],
      ["#2b2d26", "#6c734b", "#b6c758"],
      ["#6e7073", "#b8babc", "#f2f3f5"]
    ],
    images: [
      "assets/AFTER HOURS CHASSIS 34.png", // Replace with "./assets/monolith/01.jpg"
      "assets/AFTER HOURS CHASSIS 34 3.png", // Replace with "./assets/monolith/02.jpg"
      "assets/AFTER HOURS CHASSIS 34 2.png"  // Replace with "./assets/monolith/03.jpg"
    ]
  },

  {
    id: "street-gamer-forbes",
    title: "ARCADE REBEL: FORBES",
    category: "POP ART & CHARACTER ILLUSTRATION",
    year: "2026",
    description:
      "BORN FROM LATE-NIGHT ARCADE MARATHONS AND SUBWAY GRAFFITI CULTURE, THIS RETRO-WIRED APE WEARS CONTROLLER VISORS TO REMIX THE STREETS INTO A HIGH-VOLTAGE DIGITAL PLAYGROUND.",
    extraInfo:
      "ROLE: CHARACTER & STREET ARTIST • TOOLS: PROCREATE / ILLUSTRATOR",
    palettes: [
      ["#141414", "#d91e18", "#f7d51d"],
      ["#0e3b43", "#1e8296", "#c4b69c"],
      ["#3d281e", "#8c5c43", "#d4b094"]
    ],
    images: [
      "./assets/ARCADE REBEL FORBES.png"
    ]
  },

  {
    id: "whispering-hollow-shrine",
    title: "VIGIL OF THE ANCIENT",
    category: "DARK FANTASY 3D ENVIRONMENT",
    year: "2026",
    description:
      "DEEP WITHIN A MIST-CHOKED SWAMP WHERE SUNLIGHT BARELY PIERCES THE CANOPY, A FLICKERING CANDLE KEEPS ETERNAL WATCH OVER THE SUNKEN SKULL OF A FORGOTTEN TITAN.",
    extraInfo:
      "ROLE: 3D ENVIRONMENT & LIGHTING ARTIST • TOOLS: BLENDER / PHOTOSHOP",
    palettes: [
      ["#0b120d", "#243622", "#526b38"],
      ["#2e1706", "#9c4b14", "#f5a638"],
      ["#1a241b", "#6e7a5e", "#d4d9b8"]
    ],
    images: [
      "assets/VIGIL OF THE ANCIENT 1.png"
    ]
  },
  
];