# Richa Shukla — Enchanted Celestial Garden (Interactive 3D Portfolio)

An interactive, ethereal fairy-world 3D developer portfolio crafted for **Richa Shukla** (First-Year Computer Science & AI Student). Visitors explore a continuous WebGL celestial garden spanning six interconnected realms while discovering Richa's projects, journey, interests, and contact sanctuary.

---

## Enchanted World & Interactive Features

- **Signature 3D Botanical Sculpture (`src/scenes/flower/`)**: Preserves the multi-layered procedural `BufferGeometry` flower, welcome sequence (starts closed, automatically blooms with a sparkle burst and reveals *"Every little idea begins somewhere. Here's a glimpse into mine."*), tap-to-close/reopen interaction, and Close-Up Inspection mode (`OrbitControls`)—enhanced with champagne-gold thin-film iridescence, volumetric light rays, ascending golden pollen motes, and an organic stem cradle.
- **Six Interconnected Portfolio Realms**:
  - **00 · The Flower Sanctuary (Home)**: The signature flower, Moonbloom Lilies, Starbell Blossoms, Giant Luminous Tree, floating island, and an Ancient Willow Door Easter egg.
  - **01 · The Enchanted Library (About)**: Translucent glass monoliths, celestial arches, glowing inscribed rune rings, and clickable floating enchanted books.
  - **02 · The Artifact Garden (Projects)**: Bespoke interactive 3D sculptures for **StudyMate**, **VULNEX**, **Cosmic Frontier**, **COSMIX**, and **ZKure**, complete with scope notes and GitHub links.
  - **03 · The Starlight Path (Journey)**: Interactive glowing milestone beacons along a curved celestial trail with stepping stone pads.
  - **04 · The Constellation Observatory (Interests)**: Eight interconnected curiosity stars framed by a rotating astronomical armillary dome.
  - **05 · The Moonlit Sanctuary (Contact)**: Moonlit pearl orb, lotus pads, and an interactive reflective pond shader that ripples on click/tap.
- **Living World Interactions**:
  - **Interactive Fireflies**: Organic wandering flight; curious fireflies drift toward the cursor, disperse gently when approached closely, and burst into golden-lavender sparks when clicked.
  - **Responsive Flora & Crystals**: Moonbloom Lilies open on hover/tap and burst pollen; Starbell Blossoms sway and chime; Bioluminescent Mushrooms and Quartz Crystals pulse on click.
  - **8 Discoverable Relics & Portals**: Optional Field Guide counter (`0/8 RELICS`), contextual 3D hover whispers, and clickable glowing portal arches between realms.
  - **Hidden Easter Eggs**: Click the Signature Flower **3 times** (or discover all 8 relics) for **Celestial Resonance**, or type **`richa`** / click `✧` in the footer to open the **Secret Archive** and switch atmosphere presets.
- **Performance & Accessibility**: Adaptive quality tiers (`high`, `medium`, `low`), offscreen animation culling, `prefers-reduced-motion` support, touch-friendly tap interactions, and a 2D WebGL fallback.

---

## Tech Stack

- **Framework**: React 18, TypeScript, Vite
- **3D & Shaders**: Three.js, React Three Fiber (`@react-three/fiber`), Drei (`@react-three/drei`), Custom GLSL Shaders
- **Motion & Smooth Scroll**: GSAP + ScrollTrigger, Lenis, Framer Motion
- **Icons & Typography**: Lucide React, Cormorant Garamond, Manrope, DM Mono

---

## Project Structure

```text
src/
├── components/        # Loader, Navbar, Magical Cursor, RealmHUD, SecretConsole, Footer, Fallback
├── data/              # Portfolio copy, projects, journey milestones, interests, enchanted relics
├── hooks/             # Adaptive device quality & Lenis/GSAP scroll synchronization
├── scenes/            # Persistent R3F world, signature flower, flora, fireflies, architecture, artifacts, constellation
├── sections/          # Editorial portfolio overlays integrated into each realm
├── shaders/           # Custom GLSL vertex & fragment shaders (petals, nebula clouds, light rays, dust)
├── styles/            # Design tokens & global responsive styles
├── utils/             # WebGL capability check, glow texture generator, math helpers
├── App.tsx
└── main.tsx
```

---

## Installation & Local Development

### Prerequisites
- **Node.js** `>= 18.0.0`
- **npm** `>= 9.0.0`

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
Open the local URL printed by Vite (typically `http://localhost:5173`).

### 3. Build for Production
```bash
npm run build
```
Runs TypeScript typechecking (`tsc -b`) and bundles the production app into `dist/`.

### 4. Preview Production Build Locally
```bash
npm run preview
```
