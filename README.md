# 🌌 Interactive Orrery & Space Explorer

An interactive, browser-based **orrery web app** that visualizes the Solar System in 3D and lets you explore **planets, dwarf planets, comets, the asteroid belt, Near‑Earth Objects (NEAs), Potentially Hazardous Asteroids (PHAs), and live satellites** with orbital paths and trails. Includes rich textures, background starfield, per‑object info panels, navigation controls, and real‑time satellite tracking.

> Built with **HTML, CSS, JavaScript**, Three.js, and public space-data APIs.

---

## ✨ Features

* **Realistic 3D Solar System**

  * Sun + all 8 planets with **scaled** radii, distances, axial spin, and **elliptical orbits**
  * **High‑res textures** (NASA image assets) and **outer‑planet rings**
  * **Background starfield** for depth

* **Dwarf Planets**: **Pluto, Ceres, Eris, Makemake, Haumea** with orbits and info cards

* **Comets (with trails)**: **1P/Halley, C/1995 O1 Hale‑Bopp, C/2020 F3 NEOWISE, C/2011 W3 Lovejoy, C/2006 P1 McNaught, 67P/Churyumov–Gerasimenko**

* **Asteroid Belt**

  * Procedural field + sample named bodies

* **Near‑Earth Objects (NEOs) & PHAs**

  * Fetches live/near‑real‑time NEA lists
  * **Risk tags** (safe / watch / PHA) with size, composition, approach data, and orbit viz

* **Satellite Explorer** (toggle from top navigation)

  * Predicts **real‑time satellite positions** from TLEs
  * Draws orbital tracks; jump‑to satellite

* **Navigation Panel**

  * Quick‑jump to any body (search & list)
  * Focus/track camera; pause/resume orbit

* **Per‑Object Details**

  * Name, type, orbital period, semi‑major axis, eccentricity, inclination, rotation, size, composition (where available)

* **Customization**

  * Toggle orbits, trails, labels
  * Time scale (speed up/slow down), units, visual themes

---

## 🧱 Tech Stack

* **Core**: HTML, CSS, JavaScript (Vanilla)
* **3D Engine**: \[Three.js]
* **Controls**: OrbitControls (camera), custom UI
* **Data**: public APIs & static JSON caches

> The app is framework‑agnostic and runs as a static site (works on GitHub Pages).

---

## 🔗 Data Sources (APIs)

> **Note:** You can swap any of these for your preferred providers—these are typical choices.

* **NEOs / PHAs**: NASA NeoWs (Near‑Earth Object Web Service)
* **Small‑Body Meta**: JPL SBDB (Small‑Body Database) API
* **Comet Elements**: MPC/JPL small‑body catalogs (converted to JSON)
* **Satellites (TLEs)**: CelesTrak TLE endpoints (or Space‑Track.org if you have an account)
* **Textures**: NASA/USGS/ESA public domain imagery

---

## 🗺️ Future Possible Improvements

* **Physics Upgrade**: N‑body perturbations for moons and resonances; integrate SPICE kernels for high‑fidelity ephemerides
* **Moons Pack**: Add major moons (Io, Europa, Ganymede, Titan, Triton, etc.) with eclipse/shadow casting
* **Lighting & Shadows**: Cascaded shadows, HDR environment maps, sun glare/bloom toggle, night‑lights for Earth
* **Labeling UX**: Smart label decluttering and scaling; hover tooltips with miniature orbit thumbnails
* **Data Freshness**: Auto‑scheduler to refresh NEOs daily and TLEs every 6–12 hours; show “last updated” badges
* **Analytics & Filters**: Filter NEOs by MOID, H‑mag, delta‑V; sort by risk score; compare multiple objects side‑by‑side
* **Time Controls**: Date/time scrubber with presets (perihelion, opposition, conjunction)
* **Mission Overlays**: Render spacecraft trajectories (Voyager, Juno, JUICE, Lucy, DART) with flyby markers
* **AR/VR Mode**: WebXR support for headset viewing; AR scale mode for classrooms
* **Education Mode**: Step‑through lessons, quizzes, and narrated tours per planet/comet
* **Shareable Views**: Deep‑link camera/selection state in URL; export snapshots/GIFs
* **Offline Cache**: Service Worker to cache textures and last known datasets
* **Performance**: GPU instancing for asteroid belt; impostors/billboards beyond a distance cutoff
* **Accessibility**: Keyboard navigation, high‑contrast theme, screen‑reader summaries of selected object
* **Localization**: i18n strings and units (km/mi, AU) with auto‑detect
* **Testing & CI**: Visual regression tests for scene; unit tests for orbit math; GitHub Actions for lint/build/deploy
* **Plugin System**: Simple API to add new catalogs (exoplanets, NEO mission targets) without touching the core

---

## 🤝 Colaborators 

 * [Darren Samuel D'cruz](https://github.com/Darren-Dcruz)
 * [P Kamuel Shawn](https://github.com/KamuelShawn)
 * [S Kingsley Judewin](https://github.com/kingsley-udewin)
 * [Levin Thomas](https://github.com/Levin247)
 * [Darain Brit A](https://github.com/Darain-Brit-A)

---

## Click here to access website:[Orrery Web App](https://darain-brit-a.github.io/Orrery-Web-App/)
